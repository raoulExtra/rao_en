import { createHash } from 'node:crypto';
import { validateWikidataId, validatePropertyId, normalizeStatement } from './wikidata-properties.mjs';

function hashStatement(statement) {
  return createHash('sha256').update(JSON.stringify(statement)).digest('hex');
}

export function createWikidataStore({ db }) {
  if (!db || typeof db.query !== 'function') throw new Error('A database client is required');

  async function upsertEntity({ id, label = null, description = null, aliases = [], entityType = null, retrievedAt = null, sourceId = null, licenceId = null, metadata = {} }) {
    if (!validateWikidataId(id)) throw new Error('Wikidata entity must use a Q- or L-identifier');
    const entityKind = id.startsWith('L') ? 'lexeme' : 'item';
    const result = await db.query(
      `INSERT INTO rao_en.wikidata_entities
        (wikidata_id, entity_kind, label, description, aliases, entity_type, retrieved_at, source_id, licence_id, metadata)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10::jsonb)
       ON CONFLICT (wikidata_id) DO UPDATE SET
         entity_kind = EXCLUDED.entity_kind,
         label = COALESCE(EXCLUDED.label, wikidata_entities.label),
         description = COALESCE(EXCLUDED.description, wikidata_entities.description),
         aliases = CASE WHEN EXCLUDED.aliases = '[]'::jsonb THEN wikidata_entities.aliases ELSE EXCLUDED.aliases END,
         entity_type = COALESCE(EXCLUDED.entity_type, wikidata_entities.entity_type),
         retrieved_at = EXCLUDED.retrieved_at,
         source_id = EXCLUDED.source_id, licence_id = EXCLUDED.licence_id,
         metadata = CASE
           WHEN EXCLUDED.metadata = jsonb_build_object('rawId', wikidata_entities.wikidata_id)
           THEN wikidata_entities.metadata
           ELSE EXCLUDED.metadata
         END
       RETURNING id, wikidata_id`,
      [id, entityKind, label, description, JSON.stringify(aliases), entityType, retrievedAt, sourceId, licenceId, JSON.stringify(metadata)],
    );
    return result.rows[0];
  }

  async function upsertProperty({ id, label = null, description = null, status = 'unknown', retrievedAt = null, sourceId = null, licenceId = null, metadata = {} }) {
    if (!validatePropertyId(id)) throw new Error('Wikidata property must use a P-identifier');
    const result = await db.query(
      `INSERT INTO rao_en.wikidata_properties
        (property_id, label, description, status, retrieved_at, source_id, licence_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       ON CONFLICT (property_id) DO UPDATE SET
         label = COALESCE(EXCLUDED.label, wikidata_properties.label),
         description = COALESCE(EXCLUDED.description, wikidata_properties.description),
         status = CASE WHEN EXCLUDED.status = 'unknown' THEN wikidata_properties.status ELSE EXCLUDED.status END,
         retrieved_at = EXCLUDED.retrieved_at, source_id = EXCLUDED.source_id,
         licence_id = EXCLUDED.licence_id, metadata = EXCLUDED.metadata
       RETURNING id, property_id`,
      [id, label, description, status, retrievedAt, sourceId, licenceId, JSON.stringify(metadata)],
    );
    return result.rows[0];
  }

  async function storeStatement(input) {
    const statement = normalizeStatement(input);
    const subject = await upsertEntity({ id: statement.subjectId, metadata: { rawId: statement.subjectId } });
    const property = await upsertProperty({ id: statement.propertyId });
    const valueEntity = statement.valueEntityId
      ? await upsertEntity({ id: statement.valueEntityId, metadata: { rawId: statement.valueEntityId } })
      : null;
    const statementHash = hashStatement(statement);
    const result = await db.query(
      `INSERT INTO rao_en.wikidata_statements
        (subject_entity_id, property_id, value_type, value_entity_id, value_text, value, rank, qualifiers, source_references, retrieved_at, statement_hash)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9::jsonb, CURRENT_TIMESTAMP, $10)
       ON CONFLICT (subject_entity_id, property_id, statement_hash) DO UPDATE SET
         rank = EXCLUDED.rank, qualifiers = EXCLUDED.qualifiers, source_references = EXCLUDED.source_references
       RETURNING id, statement_hash`,
      [subject.id, property.id, statement.valueType, valueEntity?.id || null, statement.valueText,
        JSON.stringify(statement.value), statement.rank, JSON.stringify(statement.qualifiers),
        JSON.stringify(statement.references), statementHash],
    );
    return result.rows[0];
  }

  return { upsertEntity, upsertProperty, storeStatement };
}
