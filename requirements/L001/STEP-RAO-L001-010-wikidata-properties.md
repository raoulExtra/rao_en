---
id: STEP-RAO-L001-010
level: 1
kind: step
status: in_progress
priority: P1
title: Store Wikidata properties and statements
depends_on: [STEP-RAO-L001-003, STEP-RAO-L001-009]
document: requirements/L001/STEP-RAO-L001-010-wikidata-properties.md
---

# STEP-RAO-L001-010 — Store Wikidata properties and statements

## Purpose

Extend `rao_en` so Wikidata lookups can retain reusable properties and statements for linked lexemes and entities without hard-coding a fixed property list.

## Acceptance criteria

- Wikidata item IDs (`Q...`) and lexeme IDs (`L...`) can be linked to local records.
- Wikidata property IDs (`P...`) are stored as generic statement predicates and validated against the `P`-identifier format.
- Property validation distinguishes syntactically valid properties, known properties, deprecated properties, and unknown properties without silently discarding data.
- Statements support item, lexeme, string, URL, quantity, time, and coordinate values.
- Statement rank, qualifiers, references, retrieval time, and source/licence metadata are retained.
- The initial property mapping documents and seeds `P31` (instance of), `P279` (subclass of), `P1889` (different from), `P856` (official website), `P18` (image), `P274` (chemical formula), and `P577` (publication date).
- Duplicate statements are prevented without discarding distinct qualifiers or references.
- Tests cover Q-items, L-lexemes, P-properties, typed values, qualifiers, references, and malformed identifiers.

## Verification

- Add the generic Wikidata entity, property, and statement schema.
- Add validation for Q-, L-, and P-identifiers, including property status and unknown-property handling.
- Test storage and retrieval using mocked Wikidata responses.
- Record the property mapping and licence/provenance evidence.

## Current implementation

- Validation and normalization: `src/wikidata-properties.mjs`
- Persistence adapter: `src/wikidata-store.mjs`
- Initial property catalog: `schema/postgres/003_wikidata_property_catalog.sql`
- Tests: `tests/wikidata-properties.test.mjs`, `tests/wikidata-store.test.mjs`
- Current evidence: `npm test` passes 11 tests covering Q/L/P identifier validation, typed statements, ranks, qualifiers, references, persistence, and malformed input.
