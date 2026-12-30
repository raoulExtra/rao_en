import test from 'node:test';
import assert from 'node:assert/strict';
import { syncWikidataEntity } from '../src/wikidata-sync.mjs';

test('syncs an entity and its claims into the local store', async () => {
  const stored = { entities: [], statements: [] };
  const client = {
    async lookup(id) {
      return {
        id,
        labels: { en: { language: 'en', value: 'Example' } },
        descriptions: { en: { language: 'en', value: 'An example entity' } },
        aliases: { en: [{ language: 'en', value: 'Sample' }] },
        claims: {
          P31: [{ rank: 'normal', mainsnak: { datavalue: { type: 'wikibase-entityid', value: { id: 'Q5' } } } }],
          P856: [{ rank: 'preferred', mainsnak: { datavalue: { type: 'string', value: 'https://example.test' } } }],
        },
      };
    },
  };
  const store = {
    async upsertEntity(value) { stored.entities.push(value); return { id: stored.entities.length, wikidata_id: value.id }; },
    async storeStatement(value) { stored.statements.push(value); return { id: stored.statements.length }; },
  };

  const result = await syncWikidataEntity({ client, store, id: 'Q42' });
  assert.equal(result.entity.wikidata_id, 'Q42');
  assert.equal(stored.entities[0].label, 'Example');
  assert.equal(stored.statements.length, 2);
  assert.equal(stored.statements[0].propertyId, 'P31');
  assert.deepEqual(stored.statements[0].value, { type: 'item', id: 'Q5' });
  assert.deepEqual(stored.statements[1].value, { type: 'string', value: 'https://example.test' });
});

test('uses lexeme lemmas and preserves forms and senses', async () => {
  const client = { async lookup(id) {
    return { id, lemmas: { en: { value: 'run' } }, language: 'Q1860', lexicalCategory: 'Q24905', forms: [{ id: 'L2-F1' }], senses: [{ id: 'L2-S1' }], claims: {} };
  } };
  let entity;
  const store = { async upsertEntity(value) { entity = value; return { id: 1, wikidata_id: value.id }; }, async storeStatement() {} };
  await syncWikidataEntity({ client, store, id: 'L2' });
  assert.equal(entity.label, 'run');
  assert.equal(entity.metadata.forms[0].id, 'L2-F1');
  assert.equal(entity.metadata.senses[0].id, 'L2-S1');
});

test('sync handles entities without claims', async () => {
  const client = { async lookup(id) { return { id, labels: {}, descriptions: {}, aliases: {} }; } };
  let entity;
  const store = { async upsertEntity(value) { entity = value; return { id: 1, wikidata_id: value.id }; }, async storeStatement() { throw new Error('not called'); } };
  const result = await syncWikidataEntity({ client, store, id: 'L1' });
  assert.equal(result.statements.length, 0);
  assert.equal(entity.id, 'L1');
});
