const VOLATILE_FIELDS = new Set([
  'created_at',
  'updated_at',
  'retrieved_at',
  'accessed_at',
]);

function sortObject(value) {
  if (Array.isArray(value)) return value.map(sortObject);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortObject(value[key])]));
  }
  return value;
}

export function canonicalizeRows(rows) {
  return rows
    .map((row) => sortObject(Object.fromEntries(
      Object.entries(row).filter(([key, value]) => !VOLATILE_FIELDS.has(key) && value !== undefined),
    )))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
}

export function serializeJsonl(rows) {
  return `${canonicalizeRows(rows).map((row) => JSON.stringify(row)).join('\n')}\n`;
}
