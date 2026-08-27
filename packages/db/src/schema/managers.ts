import { pgTable, text, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const managersMaster = pgTable('managers_master', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  tacticalStyle: text('tactical_style').notNull(),
  league: text('league').notNull(),
  nation: text('nation').notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const userManagers = pgTable(
  'user_managers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    masterManagerId: text('master_manager_id')
      .notNull()
      .references(() => managersMaster.id, { onDelete: 'cascade' }),
    acquiredAt: timestamp('acquired_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('user_managers_user_idx').on(table.userId)]
);
