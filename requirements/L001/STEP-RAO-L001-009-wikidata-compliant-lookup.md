---
id: STEP-RAO-L001-009
level: 1
kind: step
status: in_progress
priority: P1
title: Implement Wikidata-compliant entry lookup
depends_on: [STEP-RAO-L001-004, STEP-RAO-L001-005]
document: requirements/L001/STEP-RAO-L001-009-wikidata-compliant-lookup.md
---

# STEP-RAO-L001-009 — Implement Wikidata-compliant entry lookup

## Purpose

Implement code that looks up `rao_en` entries in Wikidata while respecting applicable Wikidata API usage rules, licensing, attribution, privacy, and service-protection requirements.

## Acceptance criteria

- Lookups use documented Wikidata/Wikimedia APIs or approved data downloads, not unauthorized scraping.
- Requests identify the application with an informative `User-Agent` and contact URL where required.
- The client uses rate limiting, bounded concurrency, retries with backoff, and clear handling of API errors.
- Results are cached with retrieval timestamps so repeated lookups do not unnecessarily burden Wikidata services.
- Stored results retain the Wikidata Q-ID, source URL, retrieval time, attribution, and applicable licence information.
- The lookup code supports explicit opt-out, cancellation, and manual review before bulk import.
- No credentials, personal data, or undisclosed tracking are sent to Wikidata.
- Tests cover successful lookup, not-found results, rate limiting, retries, caching, cancellation, and malformed responses.
- The implementation documents the relevant Wikidata usage and licensing rules it follows.

## Test-first implementation

Implement this step test-first:

1. Write failing tests for request construction, identifier lookup, rate limiting, retries, caching, cancellation, malformed responses, and policy violations.
2. Implement the smallest lookup client that makes the tests pass.
3. Add the live Wikidata adapter only after the mocked behavior is covered.
4. Refactor only after the complete automated suite passes.

## Verification

- Review the implementation against current Wikidata API and Wikimedia reuse guidance before release.
- Run automated tests with mocked API responses and record the initial failing and final passing results.
- Verify a small live lookup manually without performing an unbounded bulk request.
- Record the request policy, attribution, licence, and test evidence.

## Current implementation

- Client: `src/wikidata-client.mjs`
- Sync adapter: `src/wikidata-sync.mjs`
- Single-entry CLI: `scripts/sync-wikidata.mjs`
- Tests: `tests/wikidata-client.test.mjs`, `tests/wikidata-sync.test.mjs`
- Current evidence: `npm test` passes 13 tests covering User-Agent identification, Q/L lookup, caching, retry backoff, cancellation, claim synchronization, and malformed-ID rejection.
- Bounded live verification: `Q42` synchronized successfully with 359 statements.
