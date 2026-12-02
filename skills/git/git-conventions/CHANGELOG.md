# git-conventions changelog

## [2.0.0] — 2026-12-02

- Breaking: the description is shorter and names the job, its triggers and its negative scope; the pointers to other offers moved into the body.
- `--force` is one rule: a bare `--force` on push is always forbidden, and `--force-with-lease` needs an explicit request on a branch nobody else uses. The description and the list no longer disagree.
- The list of operations that wait for an explicit request is no longer closed: it covers any command that discards work, deletes a ref, rewrites history or changes a remote, and names `git branch -D`, `git push --delete`, `git restore <path>`, `git checkout -- <path>`, `git stash drop|clear`, `git worktree remove --force`, `git update-ref -d`, `git filter-repo` and `git reflog expire`.
- An explicit request that names the commit ("commit this") is the approval: the agent commits this work's paths with the pathspec form and reports paths and message in the same answer. It proposes and waits only when nothing asked for the commit or the scope is open (someone else's changes, files that may hold secrets or personal data, an "everything" that would sweep unrelated work). Branch and hooks are verified either way.
- A plan, workflow or subagent skill that schedules a commit per task is not the person's request. Push, amend, force and history rewrites keep needing their own request.
- The trailer rule names the host setting that enforces it in Claude Code (`attribution`).
- A message body or trailers are allowed when the repository's documented convention requires them, such as `Signed-off-by` for DCO; `Co-Authored-By` and model signatures stay forbidden.
- A path staged only in part is committed from the index, not with a pathspec that would take the whole working-tree file.
- Declared needs add read-only `git rev-parse`, `git ls-files`, `git show`, `git merge-base` and `git grep`.
- The permission script prints its usage and exits 0 on `--help`, `-h` or `help`; before, it reported them as a usage error.
- In Codex, the permission question offers one write option, "Allow in this repo's Codex rules", that names `.codex/rules/agent-skills.rules`: Codex reads one rules file per repo, so the earlier "only for me" and "shared" options wrote the same file.

## [1.3.1] — 2026-11-18

- Security: the low-risk permission rule now covers only `permissions.mjs check`. It covered the whole script, so an agent could also run `apply` and write allow rules the person never chose. `validate` refuses a manifest that allows the script any other way. Found by the Snyk audit on skills.sh. A broader rule saved earlier stays in the host settings until it is removed by hand.

## [1.3.0] — 2026-11-18

- New section "What a push starts": before a requested push, read the workflows that push would start and say what would run, naming a deployment or a publication before pushing. For a change of documentation alone, offer the path filter. `[skip ci]` goes in the last commit of the push and only when the person chooses it. After the push, check what ran on the pushed commit.
- Declared needs gain one, low risk: `gh run list`, to see what a push started.

## [1.2.0] — 2026-11-17

- Step 0, "Permissions this skill uses": when the skill loads, `scripts/permissions.mjs check` compares the needs declared in `permissions.json` with the project and global configuration of Claude Code, Codex and Antigravity. Missing low-risk needs go in one structured question (only for me in this repo, recommended; shared in this repo; skip for now; don't ask again in this repo) and high-risk needs in another, where "Ask every time" is recommended. `apply` writes only what the person chose: in Claude Code to `.claude/settings.local.json` at the git root or `.claude/settings.json` of the session folder; in Codex to `.codex/rules/agent-skills.rules`, only when Codex trusts the project; nothing for Antigravity, which has no per-project permissions. It never writes the global configuration. "Don't ask again" is kept in `.agent-skills/permissions-state.json`, in a folder that ignores itself in git. If the check cannot run, the skill says so and goes on.
- The hosts were probed on 2026-11-17: Claude Code applies a local rule without a restart, and Codex loads project rules only in trusted projects; `codex execpolicy check` accepts the generated rules.
- Declared needs, all low risk: the permission check and read-only git (`git status`, `git diff`, `git log`, `git branch --show-current`). Commit, push, merge, reset and every other write are never declared: the host keeps asking for them.

## [1.1.0] — 2026-11-14

- The commit runs as `git add -- <paths> && git commit -m "<msg>" -- <paths>`: the pathspec keeps out what the user or another session staged, also between the check and the commit. Files that someone else staged are shown and asked about, never unstaged.
- The proposal is asked with the host's structured question tool when it has one, the recommended option first.
- The message names the change, not the process that produced it: no session names, plan or task numbers, unless the repository asks for a ticket id.
- The branch is verified again before the first write of every round of edits.
- New section "Commands that mislead": `git -C` over `cd`, the log before a push, upstreams inherited from a remote ref, `git pull` with several refspecs, reverting a merge, and tool errors read as absence.
- A precondition is read in its own command, never chained to the commit it gates.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention git-conventions and generalized: the company branch flow and the workspace-manager wording, with examples translated to English.
