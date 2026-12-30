import test from 'node:test';
import assert from 'node:assert/strict';
import { createWikidataStore } from '../src/wikidata-store.mjs';

test('upserts Wikidata entities and properties', async () => {
  const calls = [];
  const db = { async query(sql, params) {
    calls.push({ sql, params });
    return { rows: [{ id: params[0] === 'Q42' ? 7 : 9 }] };
  } };
  const store = createWikidataStore({ db });
  const entity = await store.upsertEntity({ id: 'Q42', label: 'Douglas Adams', description: 'writer' });
  const property = await store.upsertProperty({ id: 'P31', label: 'instance of', status: 'known' });
  assert.equal(entity.id, 7);
  assert.equal(property.id, 9);
  assert.equal(calls.length, 2);
  assert.match(calls[0].sql, /wikidata_entities/);
  assert.match(calls[1].sql, /wikidata_properties/);
});

test('stores a normalized statement with a stable hash', async () => {
  const calls = [];
  const db = { async query(sql, params) {
    calls.push({ sql, params });
    if (/wikidata_entities/.test(sql)) return { rows: [{ id: params[0] === 'Q42' ? 7 : 8 }] };
    if (/wikidata_properties/.test(sql)) return { rows: [{ id: 9 }] };
    return { rows: [{ id: 10 }] };
  } };
  const store = createWikidataStore({ db });
  const result = await store.storeStatement({
    subjectId: 'Q42', propertyId: 'P31', value: { type: 'item', id: 'Q5' }, rank: 'normal',
  });
  assert.equal(result.id, 10);
  const statementCall = calls.at(-1);
  assert.match(statementCall.sql, /wikidata_statements/);
  assert.match(statementCall.params.at(-1), /^[a-f0-9]{64}$/);
});
