# github-workflows 2.0.0

Reviews, creates and standardizes GitHub Actions workflows, and operates deployments through the `gh` command. `check <repo>` is read-only: it says what each workflow starts on, whether a push of documentation alone would run it, and where it leaves the pattern. `generate <repo>` and `update <repo>` write workflows from templates and show the exact lines before any edit. `status <repo>` shows the last runs and the deployed commit. `deploy <repo>` and `rollback <repo>` act on production and never run without the person's explicit yes to a plan that names the commit.

Version 2.0.0 rewrites the `description` without the per-command list, so hosts match it differently: that is why it is a major version. It also makes `status` a low-risk permission, pins every action of the templates to the full commit of its current release with `persist-credentials: false`, documents the 30-day limit of a rollback by re-run, and warns that a path filter on a required status check blocks docs-only pull requests. The permission script now prints its usage on `--help`. In Codex, the permission question now offers one write option that names the repo's single Codex rules file.

Everything runs on request. It needs Node 22 or newer, git and, for the operations, the `gh` command with a session. It needs no other skill; the skills it mentions are optional.

Acquire the whole `github-workflows` directory from `Tacuchi/agent-skills` once the ref `skill/github-workflows/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
