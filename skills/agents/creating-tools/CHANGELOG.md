# creating-tools changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten in 437 characters, without angle brackets: Claude Code showed `docs/tools/<tool>/` as `&lt;tool&gt;`. The pointers to other skills move to the body. A changed description is a major version.
- Fix: two runs in the same second shared one folder, and the second overwrote `command.txt` and `run.log` of the first. A run folder now carries milliseconds and gets a `-2`, `-3` suffix if the name exists; it is never reused. A test covers two back-to-back runs.
- Privacy: `scaffold-tool.mjs` writes `docs/tools/[tool]/.gitignore` with `runs/` and `output/`, because a run records every argument and every line the command printed. The skill says to pass secrets through environment variables.
- `record-run.mjs` names `run.log` in its last message, and the skill says to read it: the command's output goes only there.
- The Windows claim is corrected: `.cmd` tools are wrapped as `cmd /c [tool]`, and `output/latest` needs symlink rights.
- New `references/operations.md`, loaded before writing any script: the output decision (inline, tool, operator script), promoting the second script for the same task, the language picked from where the code runs with its operating-system traps, and the operation profile (no mode is plan; apply is dry run, typed confirmation, backup, apply, verify; verify exits 0, 2 or 1; rollback of one named run; a secret arrives by file, never as an argument). `SKILL.md` gains a short pointer section; the `description` does not change.
- The shell-hygiene, git and database sections shrink to four lines; the detail belongs to the skills they name.
- The permission script prints its usage and exits 0 on `--help`, `-h` or `help`; before, it reported them as a usage error.
- In Codex, the permission question offers one write option, "Allow in this repo's Codex rules", that names `.codex/rules/agent-skills.rules`: Codex reads one rules file per repo, so the earlier "only for me" and "shared" options wrote the same file.

## [1.1.1] — 2026-11-18

- Security: the low-risk permission rule now covers only `permissions.mjs check`. It covered the whole script, so an agent could also run `apply` and write allow rules the person never chose. `validate` refuses a manifest that allows the script any other way. Found by the Snyk audit on skills.sh. A broader rule saved earlier stays in the host settings until it is removed by hand.

## [1.1.0] — 2026-11-17

- Step 0, "Permissions this skill uses": when the skill loads, `scripts/permissions.mjs check` compares the needs declared in `permissions.json` with the project and global configuration of Claude Code, Codex and Antigravity. Missing low-risk needs go in one structured question (only for me in this repo, recommended; shared in this repo; skip for now; don't ask again in this repo) and high-risk needs in another, where "Ask every time" is recommended. `apply` writes only what the person chose: in Claude Code to `.claude/settings.local.json` at the git root or `.claude/settings.json` of the session folder; in Codex to `.codex/rules/agent-skills.rules`, only when Codex trusts the project; nothing for Antigravity, which has no per-project permissions. It never writes the global configuration. "Don't ask again" is kept in `.agent-skills/permissions-state.json`, in a folder that ignores itself in git. If the check cannot run, the skill says so and goes on.
- The hosts were probed on 2026-11-17: Claude Code applies a local rule without a restart, and Codex loads project rules only in trusted projects; `codex execpolicy check` accepts the generated rules.
- Declared needs: the permission check and `scaffold-tool.mjs` with low risk; `record-run.mjs` with high risk, because it runs whatever command it wraps. The scripts are run with the absolute folder of the skill, the form the rules allow.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention creating-tools and generalized: the mentions of the author's workflow harness were removed, and the scripts' messages, the comments and the README template were translated to English without changing their behavior.
