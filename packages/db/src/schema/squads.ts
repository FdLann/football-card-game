import { pgTable, text, boolean, timestamp, uuid, integer, index, unique } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { userManagers } from './managers.js';
import { userCards } from './players.js';

export const squads = pgTable(
  'squads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull().default('My Squad'),
    formationId: text('formation_id').notNull().default('4-3-3'),
    userManagerId: uuid('user_manager_id').references(() => userManagers.id, { onDelete: 'set null' }),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('squads_user_idx').on(table.userId)]
);

export const squadPositions = pgTable(
  'squad_positions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    squadId: uuid('squad_id')
      .notNull()
      .references(() => squads.id, { onDelete: 'cascade' }),
    userCardId: uuid('user_card_id')
      .notNull()
      .references(() => userCards.id, { onDelete: 'cascade' }),
    positionCode: text('position_code').notNull(),
    slotIndex: integer('slot_index').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('squad_positions_squad_idx').on(table.squadId),
    unique('squad_slot_uniq').on(table.squadId, table.slotIndex),
    unique('squad_card_uniq').on(table.squadId, table.userCardId),
  ]
);
