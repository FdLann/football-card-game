import { FastifyInstance } from 'fastify';
import {
  GachaPullRequestSchema,
  GachaPullResponseSchema,
  PlayerCardDTO,
  PlayerRarity,
} from '@game/shared-types';
import {
  PACK_DEFINITIONS,
  SHARD_CONVERSION_RATES,
  rollRarityFromSeed,
} from '@game/game-config';
import { DataAccessService } from '../services/dataAccessService.js';
import { createDbClient, schema } from '@game/db';
import { eq, and } from 'drizzle-orm';

// In-memory idempotency cache for fast response matching duplicate keys
const idempotencyCache = new Map<string, any>();

export async function gachaRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  fastify.post(
    '/api/gacha/pull',
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const body = (request.body || {}) as any;
      if (body && body.packId && !body.packType) {
        body.packType = body.packId;
      }
      const parseResult = GachaPullRequestSchema.safeParse(body);
      if (!parseResult.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Validation failed',
          details: parseResult.error.format(),
        });
      }

      const { packType, idempotencyKey } = parseResult.data;
      const authUser = request.user!;
      const cacheKey = `${authUser.id}:${idempotencyKey}`;

      // 1. Idempotency Check (Prevent duplicate execution)
      if (idempotencyCache.has(cacheKey)) {
        fastify.log.info(`Idempotent gacha request returned from cache: ${idempotencyKey}`);
        return reply.send(idempotencyCache.get(cacheKey));
      }

      const packDef = PACK_DEFINITIONS[packType] || PACK_DEFINITIONS.BASIC_PACK;
      const countToPull = packDef.cardsPerPack || 5;

      // If no database URL is set (e.g. testing mode), execute in-memory fallback
      if (!opts.databaseUrl) {
        const dummyCards: PlayerCardDTO[] = Array.from({ length: countToPull }).map((_, idx) => ({
          instanceId: `dummy_${Date.now()}_${idx}`,
          masterCardId: `p_sample_${idx + 1}`,
          name: idx === 0 ? 'Kylian Mbappé' : idx === 1 ? 'Kevin De Bruyne' : `Star Player ${idx + 1}`,
          position: idx === 0 ? 'ST' : idx === 1 ? 'CM' : 'CB',
          rarity: idx === 0 ? 'LEGENDARY' : idx === 1 ? 'EPIC' : 'RARE',
          ovr: 91 - idx * 2,
          pace: 90 - idx * 2,
          shooting: 88 - idx * 2,
          passing: 84 - idx * 2,
          dribbling: 89 - idx * 2,
          defense: 50,
          physical: 75,
          stamina: 85,
          playstyle: 'Balanced',
          level: 1,
          xp: 0,
          club: 'Real Madrid',
          league: 'La Liga',
          nation: 'France',
          unlockedAt: new Date().toISOString(),
          isDuplicate: false,
          duplicateCount: 1,
        }));

        const result = {
          success: true,
          cards: dummyCards,
          card: dummyCards[0],
          isDuplicate: false,
          shardsAwarded: 0,
          remainingWallet: { coins: 9000, gems: 500 },
          seed: `seed_${Date.now()}`,
          idempotencyKey,
        };

        idempotencyCache.set(cacheKey, result);
        return reply.send(result);
      }

      try {
        const { db, queryClient } = createDbClient(opts.databaseUrl);
        const dataAccess = new DataAccessService(db);

        // Ensure user profile & wallet exist in database
        await dataAccess.createUserProfile({
          id: authUser.id,
          username: authUser.username || authUser.email.split('@')[0] || 'User',
        });

        // Execute 100% Server-Side Multi-Card Gacha inside Drizzle Transaction
        const gachaResult = await db.transaction(async (tx) => {
          // A. Check Idempotency in Ledger Database
          const existingLedger = await tx
            .select()
            .from(schema.walletLedger)
            .where(
              and(
                eq(schema.walletLedger.userId, authUser.id),
                eq(schema.walletLedger.idempotencyKey, idempotencyKey)
              )
            )
            .limit(1);

          if (existingLedger.length > 0 && idempotencyCache.has(cacheKey)) {
            return idempotencyCache.get(cacheKey);
          }

          // B. Check Currency Sufficiency
          const wallet = await tx
            .select()
            .from(schema.userWallets)
            .where(eq(schema.userWallets.userId, authUser.id))
            .limit(1);

          const userWallet = wallet[0] || { coins: 1000, gems: 50 };

          if (packDef.currencyType === 'COIN' && userWallet.coins < packDef.cost) {
            throw new Error(`INSUFFICIENT_CURRENCY: Required ${packDef.cost} Coins, but user only has ${userWallet.coins}`);
          }
          if (packDef.currencyType === 'GEM' && userWallet.gems < packDef.cost) {
            throw new Error(`INSUFFICIENT_CURRENCY: Required ${packDef.cost} Gems, but user only has ${userWallet.gems}`);
          }

          // C. Deduct Currency & Update Wallet
          const newCoins = packDef.currencyType === 'COIN' ? userWallet.coins - packDef.cost : userWallet.coins;
          const newGems = packDef.currencyType === 'GEM' ? userWallet.gems - packDef.cost : userWallet.gems;

          await tx
            .insert(schema.userWallets)
            .values({
              userId: authUser.id,
              coins: newCoins,
              gems: newGems,
              updatedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: schema.userWallets.userId,
              set: {
                coins: newCoins,
                gems: newGems,
                updatedAt: new Date(),
              },
            });

          // D. Record Wallet Ledger Entry
          await tx.insert(schema.walletLedger).values({
            userId: authUser.id,
            amount: -packDef.cost,
            currencyType: packDef.currencyType,
            reason: `GACHA_PULL_${packType}`,
            idempotencyKey,
          });

          // E. Generate N Player Cards for Multi-Card Pack
          const pulledCards: PlayerCardDTO[] = [];
          let totalShardsAwarded = 0;
          let hasAnyDuplicate = false;

          for (let i = 0; i < countToPull; i++) {
            const rollVal = Math.random();
            const targetRarity = rollRarityFromSeed(rollVal, packType);

            let candidates = await tx
              .select()
              .from(schema.playerCardsMaster)
              .where(eq(schema.playerCardsMaster.rarity, targetRarity))
              .limit(20);

            if (candidates.length === 0) {
              candidates = await tx.select().from(schema.playerCardsMaster).limit(20);
            }

            if (candidates.length === 0) {
              throw new Error('No master players available in database catalog');
            }

            const selectedMaster = candidates[Math.floor(Math.random() * candidates.length)];

            // Check Duplicate
            const existingUserCards = await tx
              .select()
              .from(schema.userCards)
              .where(
                and(
                  eq(schema.userCards.userId, authUser.id),
                  eq(schema.userCards.masterCardId, selectedMaster.id)
                )
              );

            let isDuplicate = false;
            let shardsForCard = 0;
            let newCardInstanceId = '';

            if (existingUserCards.length > 0) {
              isDuplicate = true;
              hasAnyDuplicate = true;
              shardsForCard = SHARD_CONVERSION_RATES[targetRarity] || 10;
              totalShardsAwarded += shardsForCard;
              newCardInstanceId = existingUserCards[0].id;

              const existingShards = await tx
                .select()
                .from(schema.userPlayerShards)
                .where(
                  and(
                    eq(schema.userPlayerShards.userId, authUser.id),
                    eq(schema.userPlayerShards.masterCardId, selectedMaster.id)
                  )
                );

              const currentShardAmount = existingShards[0]?.shardAmount || 0;

              await tx
                .insert(schema.userPlayerShards)
                .values({
                  userId: authUser.id,
                  masterCardId: selectedMaster.id,
                  shardAmount: currentShardAmount + shardsForCard,
                  updatedAt: new Date(),
                })
                .onConflictDoUpdate({
                  target: [schema.userPlayerShards.userId, schema.userPlayerShards.masterCardId],
                  set: {
                    shardAmount: currentShardAmount + shardsForCard,
                    updatedAt: new Date(),
                  },
                });
            } else {
              const [newCard] = await tx
                .insert(schema.userCards)
                .values({
                  userId: authUser.id,
                  masterCardId: selectedMaster.id,
                  xp: 0,
                  level: 1,
                })
                .returning();
              newCardInstanceId = newCard.id;
            }

            let statBoost = 0;
            if (targetRarity === 'TOTW') statBoost = 3;
            else if (targetRarity === 'TOTS') statBoost = 5;
            else if (targetRarity === 'FUTTIES') statBoost = 7;
            else if (targetRarity === 'ICON_HERO') statBoost = 6;

            const cardDto: PlayerCardDTO = {
              instanceId: newCardInstanceId,
              masterCardId: selectedMaster.id,
              name: statBoost > 0 ? `${selectedMaster.name} (${targetRarity})` : selectedMaster.name,
              position: selectedMaster.position,
              rarity: targetRarity,
              ovr: Math.min(99, selectedMaster.rating + statBoost),
              pace: Math.min(99, selectedMaster.pac + statBoost),
              shooting: Math.min(99, selectedMaster.sho + statBoost),
              passing: Math.min(99, selectedMaster.pas + statBoost),
              dribbling: Math.min(99, selectedMaster.dri + statBoost),
              defense: Math.min(99, selectedMaster.def + statBoost),
              physical: Math.min(99, selectedMaster.phy + statBoost),
              stamina: 80 + statBoost,
              playstyle: targetRarity === 'TOTW' ? 'Trivela Master' : targetRarity === 'TOTS' ? 'Finesse Legend' : 'Balanced',
              level: 1,
              xp: 0,
              faceUrl: selectedMaster.faceUrl,
              club: selectedMaster.club,
              league: selectedMaster.league,
              nation: selectedMaster.nation,
              unlockedAt: new Date().toISOString(),
              isDuplicate,
              duplicateCount: isDuplicate ? (existingUserCards.length + 1) : 1,
            };

            pulledCards.push(cardDto);
          }

          return {
            success: true,
            cards: pulledCards,
            card: pulledCards[0],
            isDuplicate: hasAnyDuplicate,
            shardsAwarded: totalShardsAwarded,
            remainingWallet: {
              coins: newCoins,
              gems: newGems,
            },
            seed: `seed_${authUser.id}_${Date.now()}`,
            idempotencyKey,
          };
        });

        await queryClient.end();
        idempotencyCache.set(cacheKey, gachaResult);
        return reply.send(GachaPullResponseSchema.parse(gachaResult));
      } catch (err: any) {
        if (err.message?.includes('INSUFFICIENT_CURRENCY')) {
          return reply.status(400).send({
            statusCode: 400,
            error: 'Bad Request',
            message: err.message,
          });
        }

        fastify.log.error(`Gacha pull error: ${err?.message}`);
        return reply.status(500).send({
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'Failed to process gacha pull transaction',
        });
      }
    }
  );
}
