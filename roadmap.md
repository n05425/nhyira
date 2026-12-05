# Roadmap — Education-level-aware ERP upgrade

- [x] Record the requirement to preserve all existing education-level support; inspect shared level scoping and teaching-level matching without changing application behavior.
- [x] Select Phase 1: shared catalog-based education-level resolution, starting with billing and invoices where class-name guesses bypass the configured catalog.
- [ ] Complete Phase 1's frontend, server, and schema audit, implement catalog-based billing/invoice scope, and add regression coverage.
- [ ] Verify authenticated workflows against the existing connection; record evidence and any unavailable access. Irreversible migrations wait for explicit go-ahead.
- [ ] Phase 2: academic records, teaching, assessments, progression and reporting — follow the shared catalog contract; complete Phase 1 first.
- [ ] Phase 3: level-aware people and operations workflows — follow the same configuration and authorization engines; complete Phase 2 first.
- [ ] Phase 4: transactional finance, authoritative documents and database integrity/performance — schema changes require explicit go-ahead and verified migration access.

Baseline: the configured education_levels catalog is authoritative; education-levels.ts shares class/subject and financial scope rules. Billing and invoices currently guess a level from class names and expose a four-level picker, so other configured levels can be misclassified. Phase 1 replaces these guesses with school-bound catalog reads without changing database schema, stored data or connection settings.

# Roadmap — Central permission engine

- [x] Apply one shared permission-aware button mechanism across all modules, including dialogs and imports/exports.
- [x] Test View-only, View/Add/Edit and View/Add/Edit/Delete controls against the central policy and verify available browser flows.

- [x] Consolidate operation resolution and batch identity checks in the central authorization engine, preserving existing guards.
- [x] Add independent Import grants and enforce Import plus actual writes on both insert-only import paths; their buttons reuse the server registry.
- [x] Verify regression coverage, authenticated-function registry completeness and signed-out phone/desktop protection.
- [ ] Verify saved role changes, assignments and imports while signed in — blocked: the externally configured sign-in has no available session in this sandbox; existing .env and backend connection are unchanged.

# Roadmap — Import schdata archive modules

- [x] Inspect archive modules for compliance with project rules (currency, CSV, print, config domains, branding, RLS/grants)
- [x] Copy missing lib/component/test files for the 12 new modules
- [x] Register new modules in the portal module registry
- [x] Build database: apply new tables via Lovable migration tool (GRANTs + RLS, no seed-on-load)
- [x] Run tests + typecheck, fix errors in parallel (198/198 tests, 0 type errors)
- [x] Verify build OK and portal renders new modules (landing page verified in browser)

# Roadmap — Unified school governance

- [x] Complete the renewed December governance audit and apply shared, backward-compatible policy fixes from the uploaded requirements.
- [ ] Transactional finance, assessment-sync idempotency and remaining module gaps — blocked: need schema changes and a signed-in test school to verify.
- [ ] Audit module dependencies, central settings, authorization and live database policies; record baseline.
- [ ] Centralize configuration and authorization gaps with dependency-aware changes.
- [ ] Enforce tenant-safe configuration and connected record contracts through migrations where necessary.
- [ ] Add regression coverage and run applicable tests and browser workflows.
- [ ] Document evidence, migration status and remaining limitations.

# Roadmap — Distinct module operations

- [x] Enforce separate View, Add, Edit, Delete and Export grants, including saved role updates and assignments.
- [x] Check record identity for mixed saves and enforce export permissions across module downloads.
- [x] Add regression tests and verify available flows; signed-out desktop/mobile protection checked and full regression suite passed.
- [ ] Verify authenticated permission changes and assignment CRUD against hosted data — blocked: existing external sign-in has no available test session.

# Roadmap — Custom role and operation management

- [x] Extend existing role management with super-admin-only role, permission and assignment CRUD without replacing built-in controls.
- [x] Enforce custom operation policies on the server and mirror allowed module access in the portal.
- [x] Test protected roles, permission changes, assignment and deletion safeguards; verify signed-out protection and mobile entry page.
- [x] Preserve .env and use the existing versioned people-settings save; no schema migration or connection replacement.
- [ ] Verify create/edit/assign/revoke/delete against the existing hosted database while signed in as Super Admin — blocked: no managed session or approved sign-in is available for this externally configured project. Public branding has a pre-existing hydration mismatch; its visible desktop/mobile rendering was checked.
