---
id: REQ-RAO-L001-002
level: 1
kind: requirement
status: proposed
priority: P1
title: Support synonyms for words, prefixes, and suffixes
depends_on: []
document: requirements/L001/REQ-RAO-L001-002-synonym-relationships.md
---

# REQ-RAO-L001-002 — Support synonyms for words, prefixes, and suffixes

## Purpose

The `rao_en` database must represent synonym and related-term relationships for words, prefixes, and suffixes.

## Acceptance criteria

- Words can be linked to synonyms and related words.
- Prefixes can be linked to synonyms, variants, and near-synonyms.
- Suffixes can be linked to synonyms, variants, and near-synonyms.
- Each relationship records its type, notes, source, and applicable licence.
- Relationships can be queried in both directions.
- Duplicate relationships are prevented.
- The design supports relationships such as `-able` being a near-synonym of `-er`.
