# resolving-merge-conflicts 1.3.0

Resolves a merge already in progress: it inspects base, ours and theirs, resolves paths one at a time without touching foreign work, stops on ambiguous hunks and runs the merged checkout's build and tests before proposing an approved commit. It needs no other skill; the skills it mentions are optional.

Version 1.3.0 adds a short section for rebase and cherry-pick conflicts, regenerates lockfiles instead of hand-merging them, shows the base inline with `zdiff3`, splits the steps into one requirement per line and declares the read-only git commands the inspection uses. The permission script now prints its usage on `--help`. In Codex, the permission question now offers one write option that names the repo's single Codex rules file.

Acquire the whole `resolving-merge-conflicts` directory from `Tacuchi/agent-skills` once the ref `skill/resolving-merge-conflicts/v1.3.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
