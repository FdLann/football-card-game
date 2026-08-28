import { DbClient, schema } from '@game/db';
import { eq, and, desc, sql, ne } from 'drizzle-orm';
import { DEFAULT_MASTER_MANAGERS } from '@game/game-config';

export class DataAccessService {
  constructor(private db: DbClient) {}

  // 1. Create User Profile & Initial Wallet
  async createUserProfile(params: { id: string; username: string; avatarUrl?: string }) {
    await this.db.insert(schema.users).values({
      id: params.id,
      username: params.username,
      avatarUrl: params.avatarUrl,
    }).onConflictDoNothing();

    await this.db.insert(schema.userWallets).values({
      userId: params.id,
      coins: 1000,
      gems: 50,
    }).onConflictDoNothing();

    await this.db.insert(schema.walletLedger).values({
      userId: params.id,
      amount: 1000,
      currencyType: 'COIN',
      reason: 'WELCOME_BONUS',
      idempotencyKey: `welcome_coins_${params.id}`,
    }).onConflictDoNothing();

    // Give default manager to user upon creation
    await this.seedMasterManagers();
    const pepMgr = DEFAULT_MASTER_MANAGERS[0];
    await this.db.insert(schema.userManagers).values({
      userId: params.id,
      masterManagerId: pepMgr.id,
    }).onConflictDoNothing();
  }

  // Add & Deduct Currency Helpers
  async addCurrency(userId: string, coins: number, gems: number, reason: string) {
    if (coins > 0) {
      await this.db
        .update(schema.userWallets)
        .set({
          coins: sql`${schema.userWallets.coins} + ${coins}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.userWallets.userId, userId));

      await this.db.insert(schema.walletLedger).values({
        userId,
        amount: coins,
        currencyType: 'COIN',
        reason,
        idempotencyKey: `${reason}_c_${Date.now()}`,
      });
    }

    if (gems > 0) {
      await this.db
        .update(schema.userWallets)
        .set({
          gems: sql`${schema.userWallets.gems} + ${gems}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.userWallets.userId, userId));

      await this.db.insert(schema.walletLedger).values({
        userId,
        amount: gems,
        currencyType: 'GEM',
        reason,
        idempotencyKey: `${reason}_g_${Date.now()}`,
      });
    }
  }

  async deductCurrency(userId: string, amount: number, currencyType: 'COIN' | 'GEM', reason: string) {
    const wallet = await this.getUserWallet(userId);
    if (currencyType === 'COIN' && wallet.coins < amount) {
      throw new Error(`Insufficient Coins! Required ${amount}, available ${wallet.coins}`);
    }
    if (currencyType === 'GEM' && wallet.gems < amount) {
      throw new Error(`Insufficient Gems! Required ${amount}, available ${wallet.gems}`);
    }

    if (currencyType === 'COIN') {
      await this.db
        .update(schema.userWallets)
        .set({
          coins: sql`${schema.userWallets.coins} - ${amount}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.userWallets.userId, userId));
    } else {
      await this.db
        .update(schema.userWallets)
        .set({
          gems: sql`${schema.userWallets.gems} - ${amount}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.userWallets.userId, userId));
    }

    await this.db.insert(schema.walletLedger).values({
      userId,
      amount: -amount,
      currencyType,
      reason,
      idempotencyKey: `${reason}_deduct_${Date.now()}`,
    });

    return this.getUserWallet(userId);
  }

  // 2. Users Profile
  async getUserById(userId: string) {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.id, userId));
    return result[0] || null;
  }

  async getAllOpponents(currentUserId: string) {
    const allUsers = await this.db
      .select()
      .from(schema.users)
      .where(ne(schema.users.id, currentUserId))
      .limit(20);

    const opponents = [];
    for (const u of allUsers) {
      const activeSquad = await this.getUserActiveSquad(u.id);
      const userCards = await this.getUserCards(u.id);

      let teamOvr = 80;
      if (userCards.length > 0) {
        const sumOvr = userCards.reduce((sum, c) => sum + c.master.rating, 0);
        teamOvr = Math.round(sumOvr / userCards.length);
      }

      opponents.push({
        id: u.id,
        username: u.username,
        avatarUrl: u.avatarUrl,
        teamName: activeSquad?.squad.name || `${u.username}'s XI`,
        formationId: activeSquad?.squad.formationId || '4-3-3',
        teamOvr,
        playerCount: userCards.length,
      });
    }

    return opponents;
  }

  // 3. Player Master & User Ownership
  async getMasterPlayers(limit = 20) {
    return this.db.select().from(schema.playerCardsMaster).limit(limit);
  }

  async getStarterMasterPlayers(limit = 15) {
    return this.db
      .select()
      .from(schema.playerCardsMaster)
      .where(and(sql`${schema.playerCardsMaster.rating} >= 60`, sql`${schema.playerCardsMaster.rating} <= 75`))
      .limit(limit);
  }

  async getUserCards(userId: string) {
    return this.db
      .select({
        userCard: schema.userCards,
        master: schema.playerCardsMaster,
      })
      .from(schema.userCards)
      .innerJoin(schema.playerCardsMaster, eq(schema.userCards.masterCardId, schema.playerCardsMaster.id))
      .where(eq(schema.userCards.userId, userId));
  }

  // 4. Wallet & Currency Ledger Operations (ACID Transactions + Idempotency)
  async creditWalletBalance(params: {
    userId: string;
    currencyType: 'COIN' | 'GEM';
    amount: number;
    reason: string;
    idempotencyKey: string;
  }) {
    return this.db.transaction(async (tx) => {
      const existingLedger = await tx
        .select()
        .from(schema.walletLedger)
        .where(eq(schema.walletLedger.idempotencyKey, params.idempotencyKey));

      if (existingLedger.length > 0) {
        const wallet = await tx
          .select()
          .from(schema.userWallets)
          .where(eq(schema.userWallets.userId, params.userId));
        return { wallet: wallet[0], ledger: existingLedger[0], isDuplicate: true };
      }

      if (params.currencyType === 'COIN') {
        await tx
          .update(schema.userWallets)
          .set({
            coins: sql`${schema.userWallets.coins} + ${params.amount}`,
            updatedAt: new Date(),
          })
          .where(eq(schema.userWallets.userId, params.userId));
      } else {
        await tx
          .update(schema.userWallets)
          .set({
            gems: sql`${schema.userWallets.gems} + ${params.amount}`,
            updatedAt: new Date(),
          })
          .where(eq(schema.userWallets.userId, params.userId));
      }

      const [newLedger] = await tx
        .insert(schema.walletLedger)
        .values({
          userId: params.userId,
          amount: params.amount,
          currencyType: params.currencyType,
          reason: params.reason,
          idempotencyKey: params.idempotencyKey,
        })
        .returning();

      const [updatedWallet] = await tx
        .select()
        .from(schema.userWallets)
        .where(eq(schema.userWallets.userId, params.userId));

      return { wallet: updatedWallet, ledger: newLedger, isDuplicate: false };
    });
  }

  // 5. Sell Player Card (ACID Transaction)
  async sellUserCard(params: {
    userId: string;
    userCardId: string;
    coinAmount: number;
    idempotencyKey: string;
  }) {
    return this.db.transaction(async (tx) => {
      const cardRows = await tx
        .select({
          userCard: schema.userCards,
          master: schema.playerCardsMaster,
        })
        .from(schema.userCards)
        .innerJoin(schema.playerCardsMaster, eq(schema.userCards.masterCardId, schema.playerCardsMaster.id))
        .where(and(eq(schema.userCards.id, params.userCardId), eq(schema.userCards.userId, params.userId)));

      if (cardRows.length === 0) {
        throw new Error('Player card not found or not owned by user');
      }

      const card = cardRows[0];

      await tx.delete(schema.userCards).where(eq(schema.userCards.id, params.userCardId));

      await tx
        .update(schema.userWallets)
        .set({
          coins: sql`${schema.userWallets.coins} + ${params.coinAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(schema.userWallets.userId, params.userId));

      const [ledger] = await tx
        .insert(schema.walletLedger)
        .values({
          userId: params.userId,
          amount: params.coinAmount,
          currencyType: 'COIN',
          reason: `SELL_CARD_${card.master.name.toUpperCase()}`,
          idempotencyKey: params.idempotencyKey,
        })
        .returning();

      const [wallet] = await tx
        .select()
        .from(schema.userWallets)
        .where(eq(schema.userWallets.userId, params.userId));

      return { wallet, ledger, soldCardName: card.master.name };
    });
  }

  // 6. Get User Wallet Ledger History
  async getUserWalletLedger(userId: string, limit = 50) {
    return this.db
      .select()
      .from(schema.walletLedger)
      .where(eq(schema.walletLedger.userId, userId))
      .orderBy(desc(schema.walletLedger.createdAt))
      .limit(limit);
  }

  // 7. Wallet & Balance Queries
  async getUserWallet(userId: string) {
    const res = await this.db.select().from(schema.userWallets).where(eq(schema.userWallets.userId, userId));
    return res[0] || { coins: 1000, gems: 50 };
  }

  // 8. Managers Data Access
  async seedMasterManagers() {
    try {
      const existing = await this.db.select({ count: sql<number>`count(*)` }).from(schema.managersMaster);
      if (Number(existing[0]?.count || 0) >= DEFAULT_MASTER_MANAGERS.length) {
        return;
      }
      const values = DEFAULT_MASTER_MANAGERS.map((mgr) => ({
        id: mgr.id,
        name: mgr.name,
        tacticalStyle: mgr.tacticalStyle as any,
        league: mgr.league,
        nation: mgr.nation,
        avatarUrl: mgr.avatarUrl || null,
      }));
      await this.db.insert(schema.managersMaster).values(values).onConflictDoNothing();
    } catch (e) {
      // Fallback batch retry
      for (const mgr of DEFAULT_MASTER_MANAGERS) {
        await this.db
          .insert(schema.managersMaster)
          .values({
            id: mgr.id,
            name: mgr.name,
            tacticalStyle: mgr.tacticalStyle as any,
            league: mgr.league,
            nation: mgr.nation,
            avatarUrl: mgr.avatarUrl || null,
          })
          .onConflictDoNothing();
      }
    }
  }

  async getMasterManagers() {
    await this.seedMasterManagers();
    const rows = await this.db.select().from(schema.managersMaster);
    return rows.map((r) => {
      const fallback = DEFAULT_MASTER_MANAGERS.find((m) => m.id === r.id);
      return {
        id: r.id,
        name: r.name,
        tacticalStyle: r.tacticalStyle,
        league: r.league,
        nation: r.nation,
        avatarUrl: r.avatarUrl,
        bonuses: (fallback?.bonuses || []) as any,
        penalties: (fallback?.penalties || []) as any,
        createdAt: r.createdAt.toISOString(),
      };
    });
  }

  async getUserManagers(userId: string) {
    await this.seedMasterManagers();
    const rows = await this.db
      .select({
        userManager: schema.userManagers,
        master: schema.managersMaster,
      })
      .from(schema.userManagers)
      .innerJoin(schema.managersMaster, eq(schema.userManagers.masterManagerId, schema.managersMaster.id))
      .where(eq(schema.userManagers.userId, userId));

    return rows.map((r) => ({
      id: r.userManager.id,
      userId: r.userManager.userId,
      masterManagerId: r.userManager.masterManagerId,
      acquiredAt: r.userManager.acquiredAt.toISOString(),
      master: {
        id: r.master.id,
        name: r.master.name,
        tacticalStyle: r.master.tacticalStyle,
        league: r.master.league,
        nation: r.master.nation,
        avatarUrl: r.master.avatarUrl,
        bonuses: (DEFAULT_MASTER_MANAGERS.find((m) => m.id === r.master.id)?.bonuses || []) as any,
        penalties: (DEFAULT_MASTER_MANAGERS.find((m) => m.id === r.master.id)?.penalties || []) as any,
        createdAt: r.master.createdAt.toISOString(),
      },
    }));
  }

  async getUserManagerById(userId: string, userManagerId: string) {
    const rows = await this.db
      .select()
      .from(schema.userManagers)
      .where(and(eq(schema.userManagers.id, userManagerId), eq(schema.userManagers.userId, userId)));
    return rows[0] || null;
  }

  // 9. Active Squad Queries
  async getUserActiveSquad(userId: string) {
    const squads = await this.db
      .select()
      .from(schema.squads)
      .where(and(eq(schema.squads.userId, userId), eq(schema.squads.isActive, true)));

    if (squads.length === 0) return null;

    const squad = squads[0];
    const positions = await this.db
      .select()
      .from(schema.squadPositions)
      .where(eq(schema.squadPositions.squadId, squad.id));

    return { squad, positions };
  }

  async getUserMatchHistory(userId: string, limit = 20) {
    return this.db
      .select()
      .from(schema.matchHistory)
      .where(sql`${schema.matchHistory.homeUserId} = ${userId} OR ${schema.matchHistory.awayUserId} = ${userId}`)
      .orderBy(desc(schema.matchHistory.createdAt))
      .limit(limit);
  }
}
