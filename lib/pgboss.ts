import { config } from 'dotenv';
import PgBoss from 'pg-boss';

// Load environment variables
config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined');
}

const boss = new PgBoss({
  connectionString: process.env.DATABASE_URL,
  schema: 'pgboss',
  max: 10,
});

export async function startPGBoss() {
  await boss.start();
  return boss;
}

export default boss; 