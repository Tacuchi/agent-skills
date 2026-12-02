# github-workflows changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten in 468 characters without the per-command list and its `<repo>` placeholders, which Claude Code showed as `&lt;repo&gt;`; the six commands stay in the body. A changed description is a major version.
- Permissions: `ops.mjs status` is a low-risk need of its own; only `ops.mjs deploy` and `ops.mjs rollback` stay high risk, so reading runs no longer prompts every time.
- Templates pin every action to the full commit of its current release with the tag as a comment (`actions/checkout` v7.0.1, `docker/setup-buildx-action` v4.4.1, `docker/login-action` v4.8.0, `docker/build-push-action` v7.4.0), and checkout runs with `persist-credentials: false`. `generate` resolves the current release and its commit with `gh api` before filling a template.
- `rollback`: GitHub re-runs a run only up to 30 days after it first ran, with the original actor's privileges; an older good commit is deployed from a tag instead.
- A `pull_request` path filter on a required status check leaves docs-only pull requests Pending; the CI template and `pushing.md` say so.
- `check` points to `actionlint` and `zizmor` when they are installed, and the deployment template labels its Coolify API calls with the date they were checked.
- `pushing.md` leaves the general push checklist to the `git-conventions` skill, if available, and keeps what is specific to workflows.
- The permission script prints its usage and exits 0 on `--help`, `-h` or `help`; before, it reported them as a usage error.
- In Codex, the permission question offers one write option, "Allow in this repo's Codex rules", that names `.codex/rules/agent-skills.rules`: Codex reads one rules file per repo, so the earlier "only for me" and "shared" options wrote the same file.

## [1.0.2] — 2026-11-18

- Security: the low-risk permission rule now covers only `permissions.mjs check`. It covered the whole script, so an agent could also run `apply` and write allow rules the person never chose. `validate` refuses a manifest that allows the script any other way. Found by the Snyk audit on skills.sh. A broader rule saved earlier stays in the host settings until it is removed by hand.

## [1.0.1] — 2026-11-18

- Fix: `scripts/ops.mjs` did nothing when it was reached through a symbolic link, which is how an installed skill is reached. `status`, `deploy` and `rollback` exited with code 0 and printed nothing. The script now compares real paths to know it is the one being run, and a test runs every script of the skill through a link.
- `references/pattern.md`: a `docs-trigger` warning may stay when the tests of that workflow check the documentation itself.

## [1.0.0] — 2026-11-18

- First public version. Six commands, all on request and all taking the path of a repository: `check` reads the workflows and reports what each one starts on and where it leaves the pattern; `generate` creates a missing workflow from a template; `update` brings existing workflows to the pattern; `status` shows the last runs and the deployed commit; `deploy` and `rollback` act on production and always ask first.
- `scripts/check.mjs` needs no network. It reads the workflow files with its own reader for the part of YAML they use, and reports a file it cannot read as unreadable, never as clean.
- `scripts/ops.mjs` works through the `gh` command. `deploy` and `rollback` print a plan and a token first, and act only when that token comes back.
- Step 0, "Permissions this skill uses": reading is low risk; the operations script is high risk.
