import { pgTable, text, integer, boolean, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const matchHistory = pgTable(
  'match_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    homeUserId: uuid('home_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    awayUserId: uuid('away_user_id').references(() => users.id, { onDelete: 'cascade' }),
    isBotMatch: boolean('is_bot_match').notNull().default(false),
    botLevel: text('bot_level'),
    homeScore: integer('home_score').notNull().default(0),
    awayScore: integer('away_score').notNull().default(0),
    seed: text('seed').notNull(),
    eventsLogJson: text('events_log_json'),
    status: text('status').notNull().default('COMPLETED'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('match_history_home_idx').on(table.homeUserId),
    index('match_history_away_idx').on(table.awayUserId),
  ]
);
