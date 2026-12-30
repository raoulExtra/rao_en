ALTER TABLE rao_en.lexemes ADD COLUMN IF NOT EXISTS lexeme_id_bigint BIGINT;

UPDATE rao_en.lexemes
   SET lexeme_id_bigint = CASE
     WHEN lexeme_id::text LIKE 'LEX-%' THEN substring(lexeme_id::text FROM 5)::BIGINT
     ELSE lexeme_id::text::BIGINT
   END
 WHERE lexeme_id_bigint IS NULL;

ALTER TABLE rao_en.lexemes DROP CONSTRAINT IF EXISTS lexemes_lexeme_id_key;
ALTER TABLE rao_en.lexemes DROP COLUMN lexeme_id;
ALTER TABLE rao_en.lexemes RENAME COLUMN lexeme_id_bigint TO lexeme_id;
ALTER TABLE rao_en.lexemes ADD CONSTRAINT lexemes_lexeme_id_key UNIQUE (lexeme_id);
ALTER TABLE rao_en.lexemes ALTER COLUMN lexeme_id SET NOT NULL;

UPDATE rao_en.lexemes
   SET lexeme_id = 1,
       updated_at = CURRENT_TIMESTAMP
 WHERE written_form = 'create' AND language_code = 'en';
