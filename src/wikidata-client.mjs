const ENTITY_ID = /^[QL][0-9]+$/;

function assertEntityId(id) {
  if (typeof id !== 'string' || !ENTITY_ID.test(id)) {
    throw new Error('Wikidata lookup requires a Q- or L-identifier');
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function createWikidataClient({
  fetchImpl = globalThis.fetch,
  userAgent = 'rao_en/0.1',
  contactUrl = null,
  minIntervalMs = 250,
  retryDelayMs = 500,
  maxRetries = 3,
  sleep = defaultSleep,
  cache = new Map(),
} = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('A fetch implementation is required');
  let lastRequestAt = 0;
  let requestQueue = Promise.resolve();

  async function waitForRateLimit() {
    const elapsed = Date.now() - lastRequestAt;
    if (elapsed < minIntervalMs) await sleep(minIntervalMs - elapsed);
    lastRequestAt = Date.now();
  }

  async function request(url, options) {
    requestQueue = requestQueue.then(() => waitForRateLimit());
    await requestQueue;
    return fetchImpl(url, options);
  }

  async function lookup(id, { signal } = {}) {
    assertEntityId(id);
    if (cache.has(id)) return cache.get(id);

    const url = new URL('https://www.wikidata.org/w/api.php');
    url.searchParams.set('action', 'wbgetentities');
    url.searchParams.set('ids', id);
    url.searchParams.set('format', 'json');
    url.searchParams.set('origin', '*');
    const headers = { accept: 'application/json', 'user-agent': userAgent };
    if (contactUrl) headers['x-rao-en-contact'] = contactUrl;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      const response = await request(url, { headers, signal });
      if (response.ok) {
        const body = await response.json();
        const entity = body.entities?.[id];
        if (!entity) throw new Error(`Wikidata entity ${id} was not found`);
        cache.set(id, entity);
        return entity;
      }
      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt === maxRetries) {
        throw new Error(`Wikidata lookup failed for ${id}: HTTP ${response.status}`);
      }
      await sleep(retryDelayMs * (2 ** attempt));
    }
  }

  return { lookup, cache };
}
