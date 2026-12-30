function languageValue(values, language = 'en') {
  return values?.[language]?.value || Object.values(values || {})[0]?.value || null;
}

function normalizeClaimValue(datavalue) {
  if (!datavalue) return { type: 'unknown', metadata: {} };
  if (datavalue.type === 'wikibase-entityid') {
    const id = datavalue.value?.id;
    return { type: id?.startsWith('L') ? 'lexeme' : 'item', id };
  }
  if (datavalue.type === 'string') return { type: 'string', value: datavalue.value };
  if (datavalue.type === 'url') return { type: 'url', value: datavalue.value };
  if (datavalue.type === 'quantity') return { type: 'quantity', metadata: datavalue.value };
  if (datavalue.type === 'time') return { type: 'time', metadata: datavalue.value };
  if (datavalue.type === 'globecoordinate') return { type: 'coordinate', metadata: datavalue.value };
  if (datavalue.type === 'monolingualtext') return { type: 'monolingual_text', value: datavalue.value.text, metadata: { language: datavalue.value.language } };
  return { type: 'unknown', metadata: datavalue.value || {} };
}

export async function syncWikidataEntity({ client, store, id, signal = undefined }) {
  const entity = await client.lookup(id, { signal });
  const storedEntity = await store.upsertEntity({
    id: entity.id,
    label: languageValue(entity.labels || entity.lemmas),
    description: languageValue(entity.descriptions),
    aliases: entity.aliases?.en || [],
    metadata: {
      rawId: entity.id,
      lexicalCategory: entity.lexicalCategory || null,
      language: entity.language || null,
      forms: entity.forms || [],
      senses: entity.senses || [],
    },
  });
  const statements = [];
  for (const [propertyId, claims] of Object.entries(entity.claims || {})) {
    for (const claim of claims || []) {
      const value = normalizeClaimValue(claim.mainsnak?.datavalue);
      statements.push(await store.storeStatement({
        subjectId: entity.id,
        propertyId,
        value,
        rank: claim.rank || 'normal',
        qualifiers: claim.qualifiers || {},
        references: claim.references || [],
      }));
    }
  }
  return { entity: storedEntity, statements };
}
