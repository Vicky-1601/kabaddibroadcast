import { neon } from '@neondatabase/serverless';
import { SCHEMA_STATEMENTS } from '../server/schema.js';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const sql = neon(url);
for (const statement of SCHEMA_STATEMENTS) {
  await sql.query(statement);
}
console.log(`Schema applied (${SCHEMA_STATEMENTS.length} statements). No data was inserted.`);
