import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalizeRows, serializeJsonl } from '../src/git-data.mjs';

test('canonicalizeRows removes volatile fields and sorts deterministically', () => {
  const rows = [
    { id: 2, spelling: 'z', created_at: 'today', updated_at: 'today' },
    { id: 1, spelling: 'a', created_at: 'yesterday', updated_at: 'today' },
  ];
  assert.deepEqual(canonicalizeRows(rows), [
    { id: 1, spelling: 'a' },
    { id: 2, spelling: 'z' },
  ]);
});

test('serializeJsonl produces identical output for different input order', () => {
  const a = serializeJsonl([{ b: 2, a: 1 }, { b: 1, a: 2 }]);
  const b = serializeJsonl([{ a: 2, b: 1 }, { a: 1, b: 2 }]);
  assert.equal(a, b);
  assert.equal(a.endsWith('\n'), true);
});
