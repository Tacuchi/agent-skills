# sql-authoring changelog

## [2.2.0] — 2026-12-02

- Offline parsing (`pglast`): cover `CREATE FUNCTION` / `CREATE PROCEDURE` PL/pgSQL bodies alongside `DO` blocks, check `get_postgresql_version()`, and match `pglast` major to target PostgreSQL major (`v7` → PG 17, `v8` → PG 18; report grammar lag on newer servers such as PG 19).
- Lock-safe `NOT NULL` and timeouts: document `NOT VALID` + `VALIDATE CONSTRAINT` (PG 18+ native `NOT NULL … NOT VALID`, PG 12–17 `CHECK … NOT VALID`), lock-queue amplification under `ALTER TABLE`, and pairing `statement_timeout` with `lock_timeout`.
- Migration bundle layout: scope the five-category folder layout to hand-applied bundles and defer to existing repository migrators (Flyway, Liquibase, Goose, Alembic, Prisma) when present.
- Dialect accuracy: note failed `CREATE INDEX CONCURRENTLY` leaving `INVALID` indexes, SQLite `PRAGMA foreign_keys` outside transactions, PostgreSQL 15+ `MERGE` (and PG 17+ `RETURNING`) and `public` schema `CREATE` revocation, and pinning `search_path` on `SECURITY DEFINER` routines.
- PostgreSQL guidance, not a universal rule: how a script closes depends on who judges the result (the script, with raising `DO` guards and a counted confirmation for mass changes, or the applier, with `COMMIT`/`ROLLBACK` left commented and a no-open-transaction check); `CREATE INDEX CONCURRENTLY` as a single autocommit statement with a validity check on `indisvalid`/`indisready`, its rollback, `ANALYZE` after an expression index, the old-snapshot wait and how to unblock it without cancelling the build; and a new subsection "Queries the planner can serve" (no wrapped filter columns, no correlated subqueries, limit before decorating, `JIT:` in the plan, static SQL in functions).
- Example fix: qualify the table name in `assets/example-parameters.md` (`catalog.example`) to match the explicit-schema rule.

## [2.1.0] — 2026-11-14

- New section in the guide, "A bundle applied by hand": one code block per step with the gate in prose, `ON_ERROR_STOP`, verification in a new connection, the lock an `ALTER TABLE` holds, sequences that do not roll back, scripts that end in `ROLLBACK`, conditional rollbacks, expand and contract, and guarded routine replacement.
- The `description` is now a quoted string; its text does not change.
- Every 2.0.0 rule stays.

## [2.0.0] — 2026-09-29

- The skill, its guide, its example and its history are now in English. The `description` the host uses to activate it changes, so this is a major version.
- The guide is renamed to `references/dialect-and-migrations.md` and the example to `assets/example-parameters.md`.
- Adds generic PostgreSQL rules to the guide: idempotent forms, explicit schema, `format()` with `%L`, CTEs, a short header, a bundle in five ordered categories with coupled and global rollbacks, backups before `UPDATE`/`DELETE`, flagged irreversible operations, grants and ownership as part of the bundle, derived target sets and offline parsing with `pglast`.
- It still runs no DML or DDL through any channel and imposes no universal `BEGIN`/`COMMIT`.

## [1.1.0] — 2026-09-28

- Adds a guide to dialects, parameters, forward/rollback, dependencies, idempotency, transactions, locks and volume risks, without running mutations.

## [1.0.0] — 2026-09-28

- First standalone SQL guide with parameters, dialect, forward/rollback and application by someone else.
