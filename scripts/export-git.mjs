import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import { serializeJsonl } from '../src/git-data.mjs';

const TABLES = [
  'licences', 'sources', 'words', 'word_types', 'prefixes', 'suffixes', 'emojis',
  'lexemes', 'wikidata_entities', 'wikidata_properties', 'wikidata_statements',
  'word_word_types', 'exclusions', 'word_prefixes', 'word_suffixes', 'word_emojis',
  'word_sources', 'lexeme_wikidata_entities', 'word_wikidata_entities',
  'prefix_wikidata_entities', 'suffix_wikidata_entities',
];

const outDir = path.resolve(process.cwd(), process.argv[2] || 'data');
const pool = new Pool();
try {
  await mkdir(outDir, { recursive: true });
  for (const table of TABLES) {
    const { rows } = await pool.query(`SELECT * FROM rao_en.${table}`);
    await writeFile(path.join(outDir, `${table}.jsonl`), serializeJsonl(rows), 'utf8');
  }
  console.log(`Exported ${TABLES.length} tables to ${path.relative(process.cwd(), outDir) || '.'}`);
} finally {
  await pool.end();
}
