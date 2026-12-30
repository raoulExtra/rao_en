#!/usr/bin/env node
import pg from 'pg';
import { createWikidataClient } from '../src/wikidata-client.mjs';
import { createWikidataStore } from '../src/wikidata-store.mjs';
import { syncWikidataEntity } from '../src/wikidata-sync.mjs';

const id = process.argv[2];
if (!id) {
  console.error('Usage: node scripts/sync-wikidata.mjs <Q-id|L-id>');
  process.exit(2);
}

const pool = new pg.Pool();
try {
  const client = createWikidataClient({
    userAgent: process.env.WIKIDATA_USER_AGENT || 'rao_en/0.1',
    contactUrl: process.env.WIKIDATA_CONTACT_URL || null,
  });
  const store = createWikidataStore({ db: pool });
  const result = await syncWikidataEntity({ client, store, id });
  console.log(JSON.stringify({ id, statements: result.statements.length }, null, 2));
} finally {
  await pool.end();
}
