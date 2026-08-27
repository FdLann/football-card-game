import { DbClient, schema } from '@game/db';
import { eq, and } from 'drizzle-orm';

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
  }

  // 2. Users Profile
  async getUserById(userId: string) {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.id, userId));
    return result[0] || null;
  }

  // 3. Player Master & User Ownership
  async getMasterPlayers(limit = 20) {
    return this.db.select().from(schema.playerCardsMaster).limit(limit);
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

  // 4. Manager Master & User Ownership
  async getUserManagers(userId: string) {
    return this.db
      .select({
        userManager: schema.userManagers,
        master: schema.managersMaster,
      })
      .from(schema.userManagers)
      .innerJoin(schema.managersMaster, eq(schema.userManagers.masterManagerId, schema.managersMaster.id))
      .where(eq(schema.userManagers.userId, userId));
  }

  // 5. Squads & Positions
  async getUserActiveSquad(userId: string) {
    const squadsList = await this.db
      .select()
      .from(schema.squads)
      .where(and(eq(schema.squads.userId, userId), eq(schema.squads.isActive, true)));

    if (squadsList.length === 0) return null;
    const squad = squadsList[0];

    const positions = await this.db
      .select()
      .from(schema.squadPositions)
      .where(eq(schema.squadPositions.squadId, squad.id));

    return { squad, positions };
  }

  // 6. Currency / Wallet & Ledger
  async getUserWallet(userId: string) {
    const wallet = await this.db.select().from(schema.userWallets).where(eq(schema.userWallets.userId, userId));
    return wallet[0] || null;
  }

  async getWalletLedger(userId: string, limit = 20) {
    return this.db
      .select()
      .from(schema.walletLedger)
      .where(eq(schema.walletLedger.userId, userId))
      .limit(limit);
  }

  // 7. Player Shards
  async getUserShards(userId: string) {
    return this.db
      .select()
      .from(schema.userPlayerShards)
      .where(eq(schema.userPlayerShards.userId, userId));
  }

  // 8. Match History
  async getUserMatchHistory(userId: string, limit = 10) {
    return this.db
      .select()
      .from(schema.matchHistory)
      .where(eq(schema.matchHistory.homeUserId, userId))
      .limit(limit);
  }
}
