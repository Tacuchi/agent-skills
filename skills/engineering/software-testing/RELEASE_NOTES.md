# software-testing 2.0.0

Publishes the test strategy: it asks once per session before running the runner, requires a red-then-green regression test for every bugfix, makes tests fail against a broken version before trusting them, proves a preexisting failure against an untouched base, treats low coverage as a gap, picks the unit/integration/full level and resolves the command from the repository's own wrapper and scripts. It needs no other skill; the skills it mentions are optional complements.

Version 2.0.0 rewrites the `description`, so a host activates it on different text; that is why it is a major version. A "yes, run them" now holds for the rest of the session for the same command and level. The low-risk Gradle rule narrows from `./gradlew` to `./gradlew test` and `./gradlew check`; remove a broader `./gradlew` rule from the host settings if an earlier version saved it. Java and Angular detail moved to `references/`, read only when the repository uses that stack. The permission script now prints its usage on `--help`. In Codex, the permission question now offers one write option that names the repo's single Codex rules file.

Acquire the whole `software-testing` directory from `Tacuchi/agent-skills` once the ref `skill/software-testing/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
