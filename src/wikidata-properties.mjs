const WIKIDATA_ID = /^[QL][0-9]+$/;
const PROPERTY_ID = /^P[0-9]+$/;
const VALUE_TYPES = new Set(['item', 'lexeme', 'string', 'url', 'quantity', 'time', 'coordinate', 'monolingual_text', 'unknown']);
const RANKS = new Set(['preferred', 'normal', 'deprecated']);

export function validateWikidataId(id) {
  return typeof id === 'string' && WIKIDATA_ID.test(id);
}

export function validatePropertyId(id) {
  return typeof id === 'string' && PROPERTY_ID.test(id);
}

export function normalizeStatement(input) {
  if (!validateWikidataId(input.subjectId)) throw new Error('Statement subject must be a Q- or L-identifier');
  if (!validatePropertyId(input.propertyId)) throw new Error('Statement property must be a P-identifier');
  const rank = input.rank || 'normal';
  if (!RANKS.has(rank)) throw new Error(`Invalid statement rank: ${rank}`);
  const value = input.value || { type: 'unknown' };
  if (!VALUE_TYPES.has(value.type)) throw new Error(`Invalid statement value type: ${value.type}`);
  if ((value.type === 'item' || value.type === 'lexeme') && !validateWikidataId(value.id)) {
    throw new Error('Entity statement values must use a Q- or L-identifier');
  }
  return {
    subjectId: input.subjectId,
    propertyId: input.propertyId,
    valueType: value.type,
    valueEntityId: value.id || null,
    valueText: value.value ?? null,
    value: value.metadata || {},
    rank,
    qualifiers: input.qualifiers || [],
    references: input.references || [],
  };
}
