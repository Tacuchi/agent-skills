# sql-authoring 2.2.0

Drafts reviewable SQL scripts with dialect, parameters and rollback for another person to apply. It runs no DML or DDL through any channel, and it states transaction points per operation instead of imposing a universal `BEGIN`/`COMMIT`.

Version 2.2.0 updates the guide for PostgreSQL 18/19 and cross-dialect accuracy: `pglast` version parity (`v7` → PG 17, `v8` → PG 18) and parsing `CREATE FUNCTION`/`PROCEDURE` PL/pgSQL bodies alongside `DO` blocks; lock-safe `NOT NULL` enforcement with `NOT VALID` + `VALIDATE CONSTRAINT` and `statement_timeout` paired with `lock_timeout`; deferring to existing repository migrators (Flyway, Liquibase, Goose, Alembic, Prisma) while keeping the five-category layout for hand-applied bundles; `CONCURRENTLY` invalid-index cleanup, `MERGE`, `SECURITY DEFINER` `search_path` pinning, and SQLite `PRAGMA foreign_keys` transaction limits; and schema-qualifying the fictional example (`catalog.example`). It also adds PostgreSQL guidance on how a script closes depending on who judges the result, the full `CREATE INDEX CONCURRENTLY` routine (validity check, rollback, the old-snapshot wait and never cancelling the build), and a subsection on queries the planner can serve. The generic PostgreSQL rules of 2.0.0 and hand-applied checklist of 2.1.0 stay intact, and the `description` is unchanged.

Acquire the whole `sql-authoring` directory (including `references/` and `assets/`) from `Tacuchi/agent-skills` once the ref `skill/sql-authoring/v2.2.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
