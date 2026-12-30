---
id: REQ-RAO-L001-001
level: 1
kind: requirement
status: proposed
priority: P1
title: Store rao_en requirement files in the rao_en project folder
depends_on: []
document: requirements/L001/REQ-RAO-L001-001-project-local-requirement-files.md
---

# REQ-RAO-L001-001 — Store rao_en requirement files in the rao_en project folder

## Purpose

Dash must register `rao_en` requirements in the shared PostgreSQL database while storing their Markdown files in the owning project folder:

`_2027/rao_en/requirements/`

Dash requirements remain in `_2027/dash/requirements/`.

## Acceptance criteria

- The `rao_en` requirement is registered in Dash with project `PRJ-002`.
- Its `document_path` is relative to the `rao_en` project folder.
- Import, export, freshness checks, and validation resolve the path from the owning project folder.
- A requirement path cannot escape its owning project folder.
- The API identifies the owning project and the resolved Markdown location.
- Tests cover both Dash-local and `rao_en`-local requirement files.
