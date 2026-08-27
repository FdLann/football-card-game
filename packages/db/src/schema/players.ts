import { pgTable, text, integer, timestamp, uuid, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const playerCardsMaster = pgTable(
  'player_cards_master',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    rating: integer('rating').notNull(),
    position: text('position').notNull(),
    club: text('club').notNull(),
    league: text('league').notNull(),
    nation: text('nation').notNull(),
    pac: integer('pac').notNull(),
    sho: integer('sho').notNull(),
    pas: integer('pas').notNull(),
    dri: integer('dri').notNull(),
    def: integer('def').notNull(),
    phy: integer('phy').notNull(),
    faceUrl: text('face_url'),
    rarity: text('rarity').notNull().default('COMMON'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('player_master_rating_idx').on(table.rating),
    index('player_master_position_idx').on(table.position),
    index('player_master_club_idx').on(table.club),
    index('player_master_league_idx').on(table.league),
    index('player_master_nation_idx').on(table.nation),
  ]
);

export const userCards = pgTable(
  'user_cards',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    masterCardId: text('master_card_id')
      .notNull()
      .references(() => playerCardsMaster.id, { onDelete: 'cascade' }),
    xp: integer('xp').notNull().default(0),
    level: integer('level').notNull().default(1),
    bonusOvr: integer('bonus_ovr').notNull().default(0),
    bonusPace: integer('bonus_pace').notNull().default(0),
    bonusShooting: integer('bonus_shooting').notNull().default(0),
    bonusPassing: integer('bonus_passing').notNull().default(0),
    bonusDribbling: integer('bonus_dribbling').notNull().default(0),
    bonusDefense: integer('bonus_defense').notNull().default(0),
    bonusPhysical: integer('bonus_physical').notNull().default(0),
    unlockedAt: timestamp('unlocked_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('user_cards_user_idx').on(table.userId),
    index('user_cards_master_idx').on(table.masterCardId),
  ]
);
