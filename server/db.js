import { neon } from '@neondatabase/serverless';

let client;

export function query(text, params = []) {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw Object.assign(new Error('DATABASE_URL is not configured on the server'), { status: 500, expose: true });
    }
    client = neon(url);
  }
  return client.query(text, params);
}
