CREATE SCHEMA IF NOT EXISTS rao_en;

CREATE TABLE IF NOT EXISTS rao_en.licences (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT,
    version TEXT,
    attribution TEXT,
    UNIQUE (name, version)
);

CREATE TABLE IF NOT EXISTS rao_en.sources (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    url TEXT NOT NULL UNIQUE,
    title TEXT,
    publisher TEXT,
    licence_id BIGINT REFERENCES rao_en.licences(id),
    accessed_at TIMESTAMPTZ,
    notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rao_en.words (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    spelling TEXT NOT NULL,
    normalized_spelling TEXT GENERATED ALWAYS AS (lower(trim(spelling))) STORED,
    part_of_speech TEXT,
    definition TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (normalized_spelling)
);

CREATE TABLE IF NOT EXISTS rao_en.word_types (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rao_en.word_word_types (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    word_type_id BIGINT NOT NULL REFERENCES rao_en.word_types(id) ON DELETE CASCADE,
    PRIMARY KEY (word_id, word_type_id)
);

CREATE TABLE IF NOT EXISTS rao_en.exclusions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    excluded_spelling TEXT NOT NULL,
    excluded_word_id BIGINT REFERENCES rao_en.words(id) ON DELETE SET NULL,
    reason TEXT NOT NULL DEFAULT '',
    source_id BIGINT REFERENCES rao_en.sources(id) ON DELETE SET NULL,
    UNIQUE (word_id, excluded_spelling)
);

CREATE TABLE IF NOT EXISTS rao_en.prefixes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    value TEXT NOT NULL UNIQUE,
    meaning TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rao_en.suffixes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    value TEXT NOT NULL UNIQUE,
    meaning TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rao_en.word_prefixes (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    prefix_id BIGINT NOT NULL REFERENCES rao_en.prefixes(id) ON DELETE CASCADE,
    PRIMARY KEY (word_id, prefix_id)
);

CREATE TABLE IF NOT EXISTS rao_en.word_suffixes (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    suffix_id BIGINT NOT NULL REFERENCES rao_en.suffixes(id) ON DELETE CASCADE,
    PRIMARY KEY (word_id, suffix_id)
);

CREATE TABLE IF NOT EXISTS rao_en.emojis (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    value TEXT NOT NULL UNIQUE,
    name TEXT,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS rao_en.word_emojis (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    emoji_id BIGINT NOT NULL REFERENCES rao_en.emojis(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (word_id, emoji_id)
);

CREATE TABLE IF NOT EXISTS rao_en.word_sources (
    word_id BIGINT NOT NULL REFERENCES rao_en.words(id) ON DELETE CASCADE,
    source_id BIGINT NOT NULL REFERENCES rao_en.sources(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (word_id, source_id)
);

CREATE INDEX IF NOT EXISTS idx_words_normalized_spelling ON rao_en.words(normalized_spelling);
CREATE INDEX IF NOT EXISTS idx_exclusions_word ON rao_en.exclusions(word_id);
CREATE INDEX IF NOT EXISTS idx_word_sources_source ON rao_en.word_sources(source_id);
