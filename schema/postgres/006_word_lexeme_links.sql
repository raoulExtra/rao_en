CREATE TABLE IF NOT EXISTS rao_en.word_lexemes (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    lexeme_id BIGINT NOT NULL REFERENCES rao_en.lexemes(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL CHECK (relationship IN ('lemma', 'form', 'gloss_term')),
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (word_id, lexeme_id, relationship)
);

INSERT INTO rao_en.word_lexemes (word_id, lexeme_id, relationship, notes)
SELECT w.id, l.id, 'lemma', 'Local English lemma linked to Wikidata L9.'
FROM rao_en.words w
JOIN rao_en.lexemes l ON l.lexeme_id = 1
WHERE w.normalized_spelling = 'create'
ON CONFLICT DO NOTHING;

INSERT INTO rao_en.word_lexemes (word_id, lexeme_id, relationship, notes)
SELECT w.id, l.id, 'form', 'Wikidata L9 inflected form.'
FROM rao_en.words w
JOIN rao_en.lexemes l ON l.lexeme_id = 1
WHERE w.normalized_spelling IN ('creates', 'created', 'creating')
ON CONFLICT DO NOTHING;
