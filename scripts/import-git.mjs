import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';

const TABLES = [
  'licences', 'sources', 'words', 'word_types', 'prefixes', 'suffixes', 'emojis',
  'lexemes', 'wikidata_entities', 'wikidata_properties', 'wikidata_statements',
  'word_word_types', 'exclusions', 'word_prefixes', 'word_suffixes', 'word_emojis',
  'word_sources', 'lexeme_wikidata_entities', 'word_wikidata_entities',
  'prefix_wikidata_entities', 'suffix_wikidata_entities',
];
const GENERATED = new Set(['normalized_spelling', 'reference_url']);
const JSON_COLUMNS = new Set(['aliases', 'metadata', 'grammatical_info', 'value', 'qualifiers', 'source_references']);
const ID_TABLES = new Set([
  'licences', 'sources', 'words', 'word_types', 'prefixes', 'suffixes', 'emojis',
  'lexemes', 'wikidata_entities', 'wikidata_properties', 'wikidata_statements', 'exclusions',
]);
const dataDir = path.resolve(process.cwd(), process.argv[2] || 'data');
const pool = new Pool();
const client = await pool.connect();

try {
  await client.query('BEGIN');
  for (const table of TABLES) {
    const file = path.join(dataDir, `${table}.jsonl`);
    let content;
    try { content = await readFile(file, 'utf8'); } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for (const line of content.split('\n').filter(Boolean)) {
      const row = Object.fromEntries(Object.entries(JSON.parse(line)).filter(([key]) => !GENERATED.has(key)));
      const columns = Object.keys(row);
      if (!columns.length) continue;
      const values = columns.map((column) => {
        const value = row[column];
        if (!JSON_COLUMNS.has(column) || value === null) return value;
        if (typeof value !== 'string') return JSON.stringify(value);
        try { return JSON.stringify(JSON.parse(value)); } catch { return JSON.stringify(value); }
      });
      const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
      await client.query(
        `INSERT INTO rao_en.${table} (${columns.join(', ')}) OVERRIDING SYSTEM VALUE VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
        values,
      );
    }
  }
  await client.query('COMMIT');
  for (const table of TABLES.filter((name) => ID_TABLES.has(name))) {
    await client.query(`
      SELECT CASE
        WHEN pg_get_serial_sequence($1, 'id') IS NULL THEN NULL
        WHEN MAX(id) IS NULL THEN setval(pg_get_serial_sequence($1, 'id'), 1, false)
        ELSE setval(pg_get_serial_sequence($1, 'id'), MAX(id), true)
      END
      FROM rao_en.${table}
    `, [`rao_en.${table}`]);
  }
  console.log(`Imported Git data from ${path.relative(process.cwd(), dataDir) || '.'}`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
