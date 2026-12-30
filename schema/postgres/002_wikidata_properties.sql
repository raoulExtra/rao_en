CREATE TABLE IF NOT EXISTS rao_en.lexemes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lexeme_id TEXT NOT NULL UNIQUE,
    written_form TEXT NOT NULL,
    language_code TEXT NOT NULL DEFAULT 'en',
    grammatical_info JSONB NOT NULL DEFAULT '{}'::jsonb,
    meaning TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (lexeme_id ~ '^LEX-[0-9]{6,}$')
);

CREATE TABLE IF NOT EXISTS rao_en.wikidata_entities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    wikidata_id TEXT NOT NULL UNIQUE,
    entity_kind TEXT NOT NULL CHECK (entity_kind IN ('item', 'lexeme', 'form', 'sense')),
    label TEXT,
    description TEXT,
    aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
    entity_type TEXT,
    reference_url TEXT GENERATED ALWAYS AS ('https://www.wikidata.org/entity/' || wikidata_id) STORED,
    retrieved_at TIMESTAMPTZ,
    source_id BIGINT REFERENCES rao_en.sources(id) ON DELETE SET NULL,
    licence_id BIGINT REFERENCES rao_en.licences(id) ON DELETE SET NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CHECK (wikidata_id ~ '^(Q|L)[0-9]+$')
);

CREATE TABLE IF NOT EXISTS rao_en.wikidata_properties (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    property_id TEXT NOT NULL UNIQUE,
    label TEXT,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'unknown'
        CHECK (status IN ('known', 'unknown', 'deprecated')),
    retrieved_at TIMESTAMPTZ,
    source_id BIGINT REFERENCES rao_en.sources(id) ON DELETE SET NULL,
    licence_id BIGINT REFERENCES rao_en.licences(id) ON DELETE SET NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CHECK (property_id ~ '^P[0-9]+$')
);

CREATE TABLE IF NOT EXISTS rao_en.wikidata_statements (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    subject_entity_id BIGINT NOT NULL REFERENCES rao_en.wikidata_entities(id) ON DELETE CASCADE,
    property_id BIGINT NOT NULL REFERENCES rao_en.wikidata_properties(id) ON DELETE RESTRICT,
    value_type TEXT NOT NULL CHECK (value_type IN ('item', 'lexeme', 'string', 'url', 'quantity', 'time', 'coordinate', 'monolingual_text', 'unknown')),
    value_entity_id BIGINT REFERENCES rao_en.wikidata_entities(id) ON DELETE RESTRICT,
    value_text TEXT,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    rank TEXT NOT NULL DEFAULT 'normal' CHECK (rank IN ('preferred', 'normal', 'deprecated')),
    qualifiers JSONB NOT NULL DEFAULT '[]'::jsonb,
    source_references JSONB NOT NULL DEFAULT '[]'::jsonb,
    retrieved_at TIMESTAMPTZ,
    source_id BIGINT REFERENCES rao_en.sources(id) ON DELETE SET NULL,
    licence_id BIGINT REFERENCES rao_en.licences(id) ON DELETE SET NULL,
    statement_hash TEXT NOT NULL,
    UNIQUE (subject_entity_id, property_id, statement_hash)
);

CREATE TABLE IF NOT EXISTS rao_en.lexeme_wikidata_entities (
    lexeme_id BIGINT NOT NULL REFERENCES rao_en.lexemes(id) ON DELETE CASCADE,
    entity_id BIGINT NOT NULL REFERENCES rao_en.wikidata_entities(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT 'same_as',
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (lexeme_id, entity_id)
);

CREATE TABLE IF NOT EXISTS rao_en.word_wikidata_entities (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    entity_id BIGINT NOT NULL REFERENCES rao_en.wikidata_entities(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT 'related',
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (word_id, entity_id)
);

CREATE TABLE IF NOT EXISTS rao_en.prefix_wikidata_entities (
    prefix_id BIGINT NOT NULL REFERENCES rao_en.prefixes(id) ON DELETE CASCADE,
    entity_id BIGINT NOT NULL REFERENCES rao_en.wikidata_entities(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT 'related',
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (prefix_id, entity_id)
);

CREATE TABLE IF NOT EXISTS rao_en.suffix_wikidata_entities (
    suffix_id BIGINT NOT NULL REFERENCES rao_en.suffixes(id) ON DELETE CASCADE,
    entity_id BIGINT NOT NULL REFERENCES rao_en.wikidata_entities(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT 'related',
    notes TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (suffix_id, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_rao_en_lexemes_written_form
    ON rao_en.lexemes (lower(written_form));
CREATE INDEX IF NOT EXISTS idx_rao_en_wikidata_entities_kind
    ON rao_en.wikidata_entities (entity_kind);
CREATE INDEX IF NOT EXISTS idx_rao_en_wikidata_statements_subject
    ON rao_en.wikidata_statements (subject_entity_id);
CREATE INDEX IF NOT EXISTS idx_rao_en_wikidata_statements_property
    ON rao_en.wikidata_statements (property_id);
