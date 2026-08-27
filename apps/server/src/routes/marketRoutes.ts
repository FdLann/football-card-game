import { FastifyInstance } from 'fastify';
import { CreateListingRequestSchema } from '@game/shared-types';
import { MARKET_CONFIG, calculateNetProceeds } from '@game/game-config';
import { createDbClient, schema } from '@game/db';
import { eq, and, gt } from 'drizzle-orm';
import { DataAccessService } from '../services/dataAccessService.js';

export async function marketRoutes(fastify: FastifyInstance, opts: { databaseUrl?: string }) {
  // GET /api/market/listings
  fastify.get('/api/market/listings', async (request, reply) => {
    if (!opts.databaseUrl) {
      return reply.send({
        listings: [
          {
            id: 'm1',
            sellerUserId: 'u2',
            sellerUsername: 'Pro Seller',
            userCardId: 'uc1',
            masterCardId: 'p_sample_1',
            startPrice: 2000,
            buyNowPrice: 3500,
            highestBid: 2000,
            status: 'ACTIVE',
            expiresAt: new Date(Date.now() + 86400000).toISOString(),
            createdAt: new Date().toISOString(),
            card: {
              instanceId: 'uc1',
              masterCardId: 'p_sample_1',
              name: 'Federico Valverde',
              position: 'CM',
              rarity: 'RARE',
              ovr: 88,
              pace: 88,
              shooting: 82,
              passing: 84,
              dribbling: 84,
              defense: 80,
              physical: 82,
              stamina: 90,
              playstyle: 'Balanced',
              level: 1,
              xp: 0,
              club: 'Real Madrid',
              league: 'La Liga',
              nation: 'Uruguay',
              unlockedAt: new Date().toISOString(),
              isDuplicate: false,
              duplicateCount: 1,
            },
          },
        ],
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);

    const activeListings = await db
      .select({
        listing: schema.marketListings,
        sellerName: schema.users.username,
        card: schema.userCards,
        master: schema.playerCardsMaster,
      })
      .from(schema.marketListings)
      .innerJoin(schema.users, eq(schema.marketListings.sellerUserId, schema.users.id))
      .innerJoin(schema.userCards, eq(schema.marketListings.userCardId, schema.userCards.id))
      .innerJoin(schema.playerCardsMaster, eq(schema.userCards.masterCardId, schema.playerCardsMaster.id))
      .where(
        and(
          eq(schema.marketListings.status, 'ACTIVE'),
          gt(schema.marketListings.expiresAt, new Date())
        )
      )
      .limit(50);

    const listings = activeListings.map((item) => ({
      ...item.listing,
      sellerUsername: item.sellerName,
      card: {
        instanceId: item.card.id,
        masterCardId: item.master.id,
        name: item.master.name,
        position: item.master.position,
        rarity: item.master.rarity as any,
        ovr: item.master.rating + item.card.bonusOvr,
        pace: item.master.pac + item.card.bonusPace,
        shooting: item.master.sho + item.card.bonusShooting,
        passing: item.master.pas + item.card.bonusPassing,
        dribbling: item.master.dri + item.card.bonusDribbling,
        defense: item.master.def + item.card.bonusDefense,
        physical: item.master.phy + item.card.bonusPhysical,
        stamina: 80,
        playstyle: 'Balanced',
        level: item.card.level,
        xp: item.card.xp,
        club: item.master.club,
        league: item.master.league,
        nation: item.master.nation,
        unlockedAt: item.card.unlockedAt.toISOString(),
        isDuplicate: false,
        duplicateCount: 1,
      },
    }));

    await queryClient.end();
    return reply.send({ listings });
  });

  // POST /api/market/list
  fastify.post('/api/market/list', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const parseResult = CreateListingRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({ error: 'Invalid listing input', details: parseResult.error.format() });
    }

    const { userCardId, startPrice, buyNowPrice } = parseResult.data;
    const authUser = request.user!;

    if (!opts.databaseUrl) {
      return reply.send({ success: true, listingId: `m_${Date.now()}`, message: 'Card listed on Transfer Market' });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);

    try {
      const listing = await db.transaction(async (tx) => {
        // Verify user owns the card
        const [userCard] = await tx
          .select()
          .from(schema.userCards)
          .where(and(eq(schema.userCards.id, userCardId), eq(schema.userCards.userId, authUser.id)))
          .limit(1);

        if (!userCard) {
          throw new Error('Card not found in user collection');
        }

        // Verify card is not already listed
        const [existing] = await tx
          .select()
          .from(schema.marketListings)
          .where(and(eq(schema.marketListings.userCardId, userCardId), eq(schema.marketListings.status, 'ACTIVE')))
          .limit(1);

        if (existing) {
          throw new Error('Card is already listed on the market');
        }

        const expiresAt = new Date(Date.now() + MARKET_CONFIG.DEFAULT_LISTING_HOURS * 3600 * 1000);

        const [newList] = await tx
          .insert(schema.marketListings)
          .values({
            sellerUserId: authUser.id,
            userCardId: userCard.id,
            masterCardId: userCard.masterCardId,
            startPrice,
            buyNowPrice,
            status: 'ACTIVE',
            expiresAt,
          })
          .returning();

        return newList;
      });

      await queryClient.end();
      return reply.send({ success: true, listing, message: 'Card listed successfully!' });
    } catch (err: any) {
      await queryClient.end();
      return reply.status(400).send({ error: err.message || 'Failed to list card' });
    }
  });

  // POST /api/market/buy-now
  fastify.post('/api/market/buy-now', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { listingId } = (request.body || {}) as any;
    if (!listingId) return reply.status(400).send({ error: 'listingId is required' });

    const authUser = request.user!;

    if (!opts.databaseUrl) {
      return reply.send({
        success: true,
        message: 'Card purchased successfully via Buy Now!',
        remainingCoins: 15000,
      });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);
    const dataAccess = new DataAccessService(db);

    try {
      const result = await db.transaction(async (tx) => {
        const [listing] = await tx
          .select()
          .from(schema.marketListings)
          .where(and(eq(schema.marketListings.id, listingId), eq(schema.marketListings.status, 'ACTIVE')))
          .limit(1);

        if (!listing) {
          throw new Error('Listing not active or expired');
        }

        if (listing.sellerUserId === authUser.id) {
          throw new Error('Cannot buy your own listed card');
        }

        // Deduct coins from buyer
        const buyerWallet = await dataAccess.deductCurrency(authUser.id, listing.buyNowPrice, 'COIN', `BUY_CARD_${listing.id}`);

        // Credit coins to seller minus 5% tax
        const { netProceeds } = calculateNetProceeds(listing.buyNowPrice);
        await dataAccess.addCurrency(listing.sellerUserId, netProceeds, 0, `SELL_CARD_${listing.id}_NET`);

        // Transfer card ownership
        await tx
          .update(schema.userCards)
          .set({ userId: authUser.id, updatedAt: new Date() })
          .where(eq(schema.userCards.id, listing.userCardId));

        // Mark listing as SOLD
        await tx
          .update(schema.marketListings)
          .set({ status: 'SOLD' })
          .where(eq(schema.marketListings.id, listing.id));

        return {
          success: true,
          message: `Purchased card for ${listing.buyNowPrice.toLocaleString()} Coins! (Seller received ${netProceeds.toLocaleString()} Coins after 5% tax)`,
          remainingCoins: buyerWallet.coins,
        };
      });

      await queryClient.end();
      return reply.send(result);
    } catch (err: any) {
      await queryClient.end();
      return reply.status(400).send({ error: err.message || 'Failed to buy card' });
    }
  });

  // POST /api/market/cancel
  fastify.post('/api/market/cancel', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { listingId } = (request.body || {}) as any;
    if (!listingId) return reply.status(400).send({ error: 'listingId is required' });

    const authUser = request.user!;

    if (!opts.databaseUrl) {
      return reply.send({ success: true, message: 'Listing cancelled' });
    }

    const { db, queryClient } = createDbClient(opts.databaseUrl);

    try {
      await db
        .update(schema.marketListings)
        .set({ status: 'CANCELLED' })
        .where(
          and(
            eq(schema.marketListings.id, listingId),
            eq(schema.marketListings.sellerUserId, authUser.id),
            eq(schema.marketListings.status, 'ACTIVE')
          )
        );

      await queryClient.end();
      return reply.send({ success: true, message: 'Listing cancelled and returned to collection' });
    } catch (err: any) {
      await queryClient.end();
      return reply.status(400).send({ error: err.message || 'Failed to cancel listing' });
    }
  });
}
