import test from 'node:test';
import assert from 'node:assert/strict';
import { validateWikidataId, validatePropertyId, normalizeStatement } from '../src/wikidata-properties.mjs';

test('validates Wikidata item, lexeme, and property identifiers', () => {
  assert.equal(validateWikidataId('Q42'), true);
  assert.equal(validateWikidataId('L17'), true);
  assert.equal(validatePropertyId('P31'), true);
  assert.equal(validateWikidataId('P31'), false);
  assert.equal(validatePropertyId('Q42'), false);
});

test('normalizes a Wikidata item statement with rank and provenance', () => {
  const statement = normalizeStatement({
    subjectId: 'Q42',
    propertyId: 'P31',
    value: { type: 'item', id: 'Q5' },
    rank: 'preferred',
    qualifiers: [{ property: 'P580', value: '2000-01-01' }],
    references: [{ hash: 'ref-1' }],
  });
  assert.equal(statement.subjectId, 'Q42');
  assert.equal(statement.propertyId, 'P31');
  assert.equal(statement.valueType, 'item');
  assert.equal(statement.valueEntityId, 'Q5');
  assert.equal(statement.rank, 'preferred');
  assert.equal(statement.qualifiers.length, 1);
  assert.equal(statement.references.length, 1);
});

test('rejects invalid statement identifiers and ranks', () => {
  assert.throws(() => normalizeStatement({ subjectId: 'P31', propertyId: 'P2', value: { type: 'string', value: 'x' } }), /Q- or L-identifier/);
  assert.throws(() => normalizeStatement({ subjectId: 'Q1', propertyId: 'P2', rank: 'bad', value: { type: 'string', value: 'x' } }), /rank/);
});
