---
id: REQ-RAO-L002-001
level: 2
kind: requirement
status: proposed
priority: P1
title: Place words in a multidimensional space
depends_on: [REQ-RAO-L001-003]
document: requirements/L002/REQ-RAO-L002-001-multidimensional-word-space.md
---

# REQ-RAO-L002-001 — Place words in a multidimensional space

## Purpose

The `rao_en` database must support placing words and lexemes in a multidimensional space so that semantic, grammatical, or other measurable relationships can be represented and queried.

## Acceptance criteria

- A word or lexeme can have one or more multidimensional placements.
- Each placement stores an ordered numeric vector with a declared dimension count.
- A placement records the space name, representation type, model or method, and version.
- Placements can be associated with language, part of speech, source, licence, and retrieval or generation provenance.
- Vectors are validated so their declared dimension count matches the stored coordinates.
- Multiple spaces and models can coexist without overwriting one another.
- A placement can be refreshed or superseded while retaining its provenance and prior version.
- Similarity or distance queries can compare placements within the same space and version.
- The design supports both dense vectors and future sparse or symbolic coordinates.
- Tests cover insertion, dimension validation, multiple models, provenance, replacement, and similarity ordering.
- Export/import preserves placements deterministically without credentials or private data.

## Verification

- Add a PostgreSQL schema for word and lexeme placements, including vector metadata and provenance.
- Add validation for vector dimensions and numeric coordinates.
- Add a persistence API for creating, replacing, and querying placements.
- Add tests using a small deterministic fixture space before integrating an embedding model.
- Document the distance metric and model/licence requirements for every generated placement.
