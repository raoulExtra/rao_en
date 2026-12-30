INSERT INTO rao_en.lexemes (lexeme_id, written_form, language_code, grammatical_info, meaning, notes)
VALUES (
  'LEX-000001',
  'create',
  'en',
  '{"part_of_speech":"verb","wikidata_lexeme_id":"L9","wikidata_language_id":"Q1860","wikidata_lexical_category_id":"Q24905"}'::jsonb,
  'To bring something into existence.',
  'English verb; imported from Wikidata lexeme L9.'
)
ON CONFLICT (lexeme_id) DO UPDATE SET
  written_form = EXCLUDED.written_form,
  language_code = EXCLUDED.language_code,
  grammatical_info = EXCLUDED.grammatical_info,
  meaning = EXCLUDED.meaning,
  notes = EXCLUDED.notes,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO rao_en.lexeme_wikidata_entities (lexeme_id, entity_id, relationship, notes)
SELECT l.id, e.id, 'same_as', 'English verb lexeme for create.'
FROM rao_en.lexemes l
JOIN rao_en.wikidata_entities e ON e.wikidata_id = 'L9'
WHERE l.lexeme_id = 'LEX-000001'
ON CONFLICT (lexeme_id, entity_id) DO UPDATE SET notes = EXCLUDED.notes;
