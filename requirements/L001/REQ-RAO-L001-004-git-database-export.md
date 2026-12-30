---
id: REQ-RAO-L001-004
level: 1
kind: requirement
status: proposed
priority: P1
title: Export database state for Git
depends_on: []
document: requirements/L001/REQ-RAO-L001-004-git-database-export.md
---

# REQ-RAO-L001-004 — Export database state for Git

## Purpose

The PostgreSQL database must have a reproducible, reviewable representation that can be saved in Git without relying on a binary or volatile database dump.

## Acceptance criteria

- Schema changes remain reproducible through ordered PostgreSQL migration files.
- Database content can be exported into human-readable files under `data/`.
- Exported records use stable natural keys and deterministic ordering.
- Volatile fields such as creation, update, retrieval, and synchronization timestamps are excluded or normalized.
- Words, lexemes, word-to-lexeme links, Wikidata entities, Wikidata properties, statements, sources, and licences can be exported.
- Exporting the same database state twice produces identical files.
- An import command can recreate the exported records after migrations have been applied.
- Exported Wikidata content retains identifier, source, attribution, licence, and provenance information.
- The export does not include credentials, connection strings, or private user data.
- Tests verify deterministic output, stable ordering, round-trip import, and duplicate-safe re-import.

## Verification

- Add `scripts/export-git.mjs` and `scripts/import-git.mjs`.
- Add deterministic JSONL or SQL seed files under `data/`.
- Add package commands for database export and import.
- Run export twice and compare the resulting files byte-for-byte.
- Import the exported data into a clean PostgreSQL schema and run the test suite.
