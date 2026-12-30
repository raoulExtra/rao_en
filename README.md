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
