import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as usersSchema from './schema/users.js';
import * as playersSchema from './schema/players.js';
import * as managersSchema from './schema/managers.js';
import * as squadsSchema from './schema/squads.js';
import * as economySchema from './schema/economy.js';
import * as matchesSchema from './schema/matches.js';
import * as divisionSchema from './schema/division.js';
import * as marketSchema from './schema/market.js';
import * as sbcSchema from './schema/sbc.js';
import * as dummySchema from './schema/dummy.js';

export const schema = {
  ...usersSchema,
  ...playersSchema,
  ...managersSchema,
  ...squadsSchema,
  ...economySchema,
  ...matchesSchema,
  ...divisionSchema,
  ...marketSchema,
  ...sbcSchema,
  ...dummySchema,
};

export function createDbClient(connectionString: string) {
  const queryClient = postgres(connectionString, { max: 1 });
  const db = drizzle(queryClient, { schema });
  return { db, queryClient };
}

export type DbClient = ReturnType<typeof createDbClient>['db'];
