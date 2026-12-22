import { neon } from '@neondatabase/serverless';
import { SCHEMA_STATEMENTS } from './schema.js';

let client;
let schemaReady = null;

function getClient() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw Object.assign(new Error('DATABASE_URL is not configured on the server'), { status: 500, expose: true });
    }
    client = neon(url);
  }
  return client;
}

// Creates the (empty) tables the first time they are missing. Safe to run repeatedly.
function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        await getClient().query(statement);
      }
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

export async function query(text, params = []) {
  try {
    return await getClient().query(text, params);
  } catch (err) {
    if (err.code === '42P01') { // undefined_table: first run on a fresh database
      await ensureSchema();
      return getClient().query(text, params);
    }
    throw err;
  }
}
