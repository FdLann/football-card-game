import { pgTable, text, integer, timestamp, uuid, index, unique, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';
import { playerCardsMaster } from './players.js';

export const userWallets = pgTable(
  'user_wallets',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    coins: integer('coins').notNull().default(1000),
    gems: integer('gems').notNull().default(50),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    check('user_wallets_coins_check', sql`${table.coins} >= 0`),
    check('user_wallets_gems_check', sql`${table.gems} >= 0`),
  ]
);

export const walletLedger = pgTable(
  'wallet_ledger',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    amount: integer('amount').notNull(),
    currencyType: text('currency_type').notNull(),
    reason: text('reason').notNull(),
    idempotencyKey: text('idempotency_key').unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('wallet_ledger_user_idx').on(table.userId),
    index('wallet_ledger_idempotency_idx').on(table.idempotencyKey),
  ]
);

export const userPlayerShards = pgTable(
  'user_player_shards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    masterCardId: text('master_card_id')
      .notNull()
      .references(() => playerCardsMaster.id, { onDelete: 'cascade' }),
    shardAmount: integer('shard_amount').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique('user_shard_card_uniq').on(table.userId, table.masterCardId),
    index('user_shards_user_idx').on(table.userId),
    check('user_shards_amount_check', sql`${table.shardAmount} >= 0`),
  ]
);
