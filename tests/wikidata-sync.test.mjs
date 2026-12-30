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

test('sync handles entities without claims', async () => {
  const client = { async lookup(id) { return { id, labels: {}, descriptions: {}, aliases: {} }; } };
  let entity;
  const store = { async upsertEntity(value) { entity = value; return { id: 1, wikidata_id: value.id }; }, async storeStatement() { throw new Error('not called'); } };
  const result = await syncWikidataEntity({ client, store, id: 'L1' });
  assert.equal(result.statements.length, 0);
  assert.equal(entity.id, 'L1');
});
