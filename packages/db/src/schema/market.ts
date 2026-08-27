import { pgTable, text, integer, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { userCards, playerCardsMaster } from './players.js';

export const marketListings = pgTable(
  'market_listings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sellerUserId: uuid('seller_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    userCardId: uuid('user_card_id')
      .notNull()
      .references(() => userCards.id, { onDelete: 'cascade' }),
    masterCardId: text('master_card_id')
      .notNull()
      .references(() => playerCardsMaster.id, { onDelete: 'cascade' }),
    startPrice: integer('start_price').notNull(),
    buyNowPrice: integer('buy_now_price').notNull(),
    highestBid: integer('highest_bid').notNull().default(0),
    highestBidderUserId: uuid('highest_bidder_user_id').references(() => users.id, { onDelete: 'set null' }),
    status: text('status').notNull().default('ACTIVE'), // 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'CANCELLED'
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('market_listings_seller_idx').on(table.sellerUserId),
    index('market_listings_status_idx').on(table.status),
    index('market_listings_master_idx').on(table.masterCardId),
  ]
);
