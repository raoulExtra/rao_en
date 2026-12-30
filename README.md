# rao_en

Project workspace.

See [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) for the project goal.

## Wikidata lookup

After configuring PostgreSQL, sync one Wikidata item or lexeme with:

```bash
WIKIDATA_USER_AGENT='rao_en/0.1 (contact-url)' \
node scripts/sync-wikidata.mjs Q42
```

The command performs one bounded lookup, stores the entity and claims, and reports the number of statements synchronized. It does not perform bulk synchronization.

## Git database snapshots

Export the current PostgreSQL state into deterministic, reviewable JSONL files:

```bash
npm run db:export
```

The files are written to `data/`. Re-import them after applying the schema migrations with:

```bash
npm run db:import
```

The export omits volatile timestamps, sorts records deterministically, and the import is duplicate-safe.

For a Git-ready save check, run:

```bash
npm run db:save
git add schema data
git commit -m "Save database state"
```

To verify that the committed snapshot exactly matches the current database:

```bash
npm run db:verify
```

Validate all PostgreSQL migrations against the configured database:

```bash
npm run db:schema-test
```
