# creating-tools 2.0.0

Organizes auxiliary developer tools under `docs/tools/[tool]/` with a README contract, immutable timestamped runs and an `output/latest` pointer. It ships two dependency-free Node scripts, `scaffold-tool.mjs` and `record-run.mjs`, and a README template. It needs no other skill.

Version 2.0.0 rewrites the `description`, so hosts match it differently: that is why it is a major version. It also fixes two problems. Two runs in the same second no longer overwrite each other: each run gets its own folder. And run logs stay out of git: the scaffolder writes a `.gitignore` for `runs/` and `output/`, since a run records every argument and every line of output. For a tool scaffolded with an earlier version, add that `.gitignore` by hand. The permission script now prints its usage on `--help`. In Codex, the permission question now offers one write option that names the repo's single Codex rules file.

It also adds `references/operations.md`, read before writing any script: whether the code becomes a tool at all, which language fits where it runs, and an operation profile for remote changes a person runs (plan, apply with a dry run and a typed confirmation, verify with fixed exit codes, rollback of one named run, secrets by file).

Acquire the whole `creating-tools` directory from `Tacuchi/agent-skills` once the ref `skill/creating-tools/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
