---
id: REQ-RAO-L001-003
level: 1
kind: requirement
status: proposed
priority: P1
title: Store lexemes and Wikidata links
depends_on: []
document: requirements/L001/REQ-RAO-L001-003-lexeme-wikidata-storage.md
---

# REQ-RAO-L001-003 — Store lexemes and Wikidata links

## Purpose

The `rao_en` database must store lexemes with links to Wikidata where a corresponding Wikidata entity exists.

## Acceptance criteria

- A lexeme has a stable, unique lexeme ID and can be stored with its written form, language, grammatical or lexical information, and meaning.
- A Wikidata Q-ID can be stored and validated in a consistent format such as `Q42`.
- Wikidata labels, descriptions, aliases, entity type, and reference URL can be stored without replacing the local record.
- A lexeme or thing may exist without a Wikidata match, and a Wikidata match may be added later.
- Relationships can connect words, prefixes, suffixes, lexemes, Wikidata entities, sources, and licences.
- Imported Wikidata data retains source, retrieval, attribution, and licence metadata.
- Tests cover local-only records, linked Wikidata records, aliases, missing matches, and duplicate Q-ID protection.
