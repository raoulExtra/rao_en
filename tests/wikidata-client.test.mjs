import test from 'node:test';
import assert from 'node:assert/strict';
import { createWikidataClient } from '../src/wikidata-client.mjs';

test('looks up Q-items and L-lexemes with an identifying User-Agent', async () => {
  const requests = [];
  const client = createWikidataClient({
    userAgent: 'rao_en/0.1 (https://github.com/raoulExtra/rao_en)',
    minIntervalMs: 0,
    fetchImpl: async (url, options) => {
      requests.push({ url, options });
      return new Response(JSON.stringify({ entities: { Q42: { id: 'Q42', labels: { en: { value: 'Douglas Adams' } } } } }), { status: 200 });
    },
  });

  const result = await client.lookup('Q42');
  assert.equal(result.id, 'Q42');
  assert.equal(requests.length, 1);
  assert.match(requests[0].options.headers['user-agent'], /rao_en/);
  assert.match(String(requests[0].url), /ids=Q42/);
});

test('caches repeated lookups', async () => {
  let calls = 0;
  const client = createWikidataClient({
    minIntervalMs: 0,
    fetchImpl: async () => {
      calls += 1;
      return new Response(JSON.stringify({ entities: { L1: { id: 'L1' } } }), { status: 200 });
    },
  });

  await client.lookup('L1');
  await client.lookup('L1');
  assert.equal(calls, 1);
});

test('retries rate limits and transient server failures with backoff', async () => {
  let calls = 0;
  const waits = [];
  const client = createWikidataClient({
    minIntervalMs: 0,
    retryDelayMs: 1,
    sleep: async (ms) => waits.push(ms),
    fetchImpl: async () => {
      calls += 1;
      if (calls < 3) return new Response('', { status: calls === 1 ? 429 : 503 });
      return new Response(JSON.stringify({ entities: { Q1: { id: 'Q1' } } }), { status: 200 });
    },
  });

  const result = await client.lookup('Q1');
  assert.equal(result.id, 'Q1');
  assert.equal(calls, 3);
  assert.deepEqual(waits, [1, 2]);
});

test('returns a clear not-found error for a valid missing identifier', async () => {
  const client = createWikidataClient({
    minIntervalMs: 0,
    fetchImpl: async () => new Response(JSON.stringify({ entities: {} }), { status: 200 }),
  });
  await assert.rejects(client.lookup('Q999999999'), /Q999999999 was not found/);
});

test('propagates cancellation to the Wikidata request', async () => {
  const controller = new AbortController();
  controller.abort();
  const client = createWikidataClient({
    minIntervalMs: 0,
    fetchImpl: async (_url, options) => {
      assert.equal(options.signal, controller.signal);
      throw new DOMException('Aborted', 'AbortError');
    },
  });
  await assert.rejects(client.lookup('Q42', { signal: controller.signal }), /Aborted/);
});

test('rejects malformed identifiers before making a request', async () => {
  let calls = 0;
  const client = createWikidataClient({ fetchImpl: async () => { calls += 1; } });
  await assert.rejects(client.lookup('P31'), /Q- or L-identifier/);
  assert.equal(calls, 0);
});
