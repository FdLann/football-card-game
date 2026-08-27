import { pgTable, integer, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const userRankings = pgTable(
  'user_rankings',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    division: integer('division').notNull().default(10), // Div 10 down to Div 1 (1 = Highest Rank)
    eloRating: integer('elo_rating').notNull().default(1000),
    wins: integer('wins').notNull().default(0),
    draws: integer('draws').notNull().default(0),
    losses: integer('losses').notNull().default(0),
    seasonPoints: integer('season_points').notNull().default(0),
    claimedRewardsAt: timestamp('claimed_rewards_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('user_rankings_division_idx').on(table.division),
    index('user_rankings_elo_idx').on(table.eloRating),
  ]
);
