import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const dummyHealthCheck = pgTable('dummy_health_check', {
  id: uuid('id').defaultRandom().primaryKey(),
  statusMessage: text('status_message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
