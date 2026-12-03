# Unified school governance — verification

## Current baseline (2026-12-02)

- The six-domain configuration registry, versioned configuration RPC callers, central operation registry and tenant-bound school resolver already exist. Preserve and extend these, rather than add parallel configuration owners.
- The earlier governance plan is archived at `.lovable/plan/unified-school-governance-2026-11-05.md`; its historical database observations are not evidence of the current hosted database.
- Repository migrations contain membership resolution, restrictive tenant policies and relationship ownership checks. Their presence does not establish that the external database has applied them.
- The current project has no managed Cloud connection. The session command refused to mint a test session; authenticated end-to-end flows and current hosted policies require access not available here.
- No current build or runtime errors were present in the available diagnostics before modification.

## Intended scope

Audit the requested academic, operations and financial modules against existing authoritative configuration and access services. Apply the smallest complete shared fixes found, preserve the environment and external connection, and add regression evidence. Do not claim full tenant isolation or transactional workflow verification from source inspection alone.

## Migration status

No new schema changes have been applied in this request. Do not replace the external connection or run an alternate schema apply path.

## Results

- Fixed: library, publicity, messaging, results, termly reports and performance tracker no longer read the earliest/unscoped settings row; all use the school-bound shared readers.
- Fixed: browser settings caches are now per account and cleared on sign-in change; saves notify dependent screens.
- Fixed: results with no publication record default to unpublished for learners.
- Fixed: performance risk-threshold saves target the caller's school and reject stale concurrent saves instead of silently succeeding.
- Tests: 280/280 pass (`bunx vitest run`), typecheck clean. New: src/test/configuration-integration.test.ts.
- Not verified: signed-in flows and live database policies (no session or database diagnostics available for this external backend). No migrations applied.
- Outstanding (larger, need schema/transactions): atomic payments/billing runs with idempotency, persisted invoice lines/receipts, idempotent assessment sync from assignments/exams/regrades, period guards on moves of existing exams/lessons/timetable rows, inline-quiz cross-module permission, configured messaging audiences/channels and publicity retention on public reads.