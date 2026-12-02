# git-conventions 2.0.0

Sets safe git rules: read-only operations are always allowed, an explicit request to commit is the approval and other commits are proposed with exact paths and a one-line message, and any command that rewrites history, discards work or changes a remote needs an explicit request. It verifies the declared branch and dirty state before editing. It needs no other skill; the skills it mentions are optional.

Version 2.0.0 changes the description, which is a breaking change for routing. It settles `--force` (never bare; `--force-with-lease` only on request), widens the guarded commands to every destructive or publishing one, commits at once on an explicit request with a clear scope and proposes otherwise, states that a scheduled commit in a plan is not a request, names the Claude Code `attribution` setting that enforces the no-trailer rule, allows a body or trailers when the repository requires them, keeps a partial staging intact, and declares more read-only git commands. The permission script now prints its usage on `--help`. In Codex, the permission question now offers one write option that names the repo's single Codex rules file.

Acquire the whole `git-conventions` directory from `Tacuchi/agent-skills` once the ref `skill/git-conventions/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
