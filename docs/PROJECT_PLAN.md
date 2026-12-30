# rao_en Project Plan

## Goal

Build a database of known English words and their exclusions, including:

- Word types
- Prefixes and suffixes
- Related emojis
- URL references
- The licences associated with those references and other project data

The project should keep these relationships structured, searchable, and traceable so that each word record can be reviewed along with its exclusions, linguistic metadata, emoji associations, sources, and licence information.

## PostgreSQL schema

The initial PostgreSQL schema is in `schema/postgres/001_initial.sql` and uses the `rao_en` schema. It provides:

- `words` for canonical spellings, definitions, part of speech, and notes
- `exclusions` for excluded alternatives and reasons
- `word_types` and `word_word_types` for grammatical or other classifications
- `prefixes`, `suffixes`, and their word relationship tables
- `emojis` and `word_emojis` for emoji associations
- `sources`, `licences`, and `word_sources` for URL references, attribution, and licence tracking
- `lexemes` for stable BIGINT local lexeme IDs and lexical metadata
- `wikidata_entities`, `wikidata_properties`, and `wikidata_statements` for Q-items, L-lexemes, P-properties, typed values, qualifiers, references, and provenance
- entity-link tables connecting Wikidata records to words, prefixes, suffixes, and lexemes

All relationships use foreign keys, cascade cleanup for word-owned associations, and uniqueness constraints to prevent duplicate normalized words and duplicate links.

## Level 1 requirements

- `REQ-RAO-L001-001` — Store rao_en requirement files in the rao_en project folder. The requirement is registered in Dash under project `PRJ-002` and its Markdown record is stored in `requirements/L001/` within this project.
- `REQ-RAO-L001-002` — Support synonyms and `see also` relationships for words, prefixes, and suffixes, including relationship types, notes, sources, and licences.
- `REQ-RAO-L001-003` — Store lexemes and Wikidata links, preserving stable lexeme IDs, local data, Wikidata identifiers, aliases, sources, and licences.

### Level 1 implementation steps

1. `STEP-RAO-L001-001` — Define the Level 1 data model for words, prefixes, suffixes, lexemes, sources, and licences.
2. `STEP-RAO-L001-002` — Add stable lexeme IDs and lexeme-to-word/Wikidata relationships.
3. `STEP-RAO-L001-003` — Add synonym and `see also` relationships for words, prefixes, and suffixes.
4. `STEP-RAO-L001-004` — Add Wikidata Q-ID, label, description, alias, entity-type, URL, and retrieval metadata.
5. `STEP-RAO-L001-005` — Add source, attribution, and licence provenance to imported and manually entered records.
6. `STEP-RAO-L001-006` — Seed representative words, prefixes, suffixes, relationships, lexemes, and Wikidata links.
7. `STEP-RAO-L001-007` — Add validation and query coverage for IDs, duplicates, relationships, and missing Wikidata matches.
8. `STEP-RAO-L001-008` — Verify the complete Level 1 workflow and document the schema and data integrity evidence.
9. `STEP-RAO-L001-009` — Implement Wikidata-compliant entry lookup with documented API use, rate limiting, caching, attribution, licensing, and review controls.
10. `STEP-RAO-L001-010` — Store generic Wikidata properties and statements for Q-items and L-lexemes, including typed values, qualifiers, references, and provenance.
