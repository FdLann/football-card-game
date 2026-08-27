import postgres from 'postgres';

export async function runSeed(connectionString: string, seedSql: string) {
  const sql = postgres(connectionString, { max: 1 });
  try {
    await sql.unsafe(seedSql);
    console.log('✅ Seed data applied successfully');
  } finally {
    await sql.end();
  }
}
