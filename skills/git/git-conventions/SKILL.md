---
name: git-conventions
description: "Applies safe git rules and commit conventions in any repository: an explicit request to commit is the approval, otherwise commits are proposed with exact paths and a one-line message, the declared branch and dirty state are checked before edits, and commands that rewrite history, discard work or publish wait for their own request. Use when git is involved, including commit, save or stage changes, commit message, branch, push, merge, rebase, reset, tag or stash. Not for resolving a merge already in progress or for writing GitHub Actions workflows."
---

# git-conventions — Safe git and commit conventions

## Step 0 — Permissions this skill uses

Run this once, when the skill loads and before its other steps. It keeps the session from stopping on a prompt for a command this skill is known to run. It is not a security check: the host and its hooks still decide.

1. Run `node <skill dir>/scripts/permissions.mjs check --root <session folder> --host <claude|codex|agy>`. `<skill dir>` is the folder of this `SKILL.md`; `<session folder>` is the folder where the session started; the host is the one you run in.
2. If `node` is missing or the command fails, say so, list the needs in `<skill dir>/permissions.json` and go on with the skill.
3. Read `hosts.<host>` in the output. Show its `notice` when there is one.
4. Ask each entry of its `questions` with the host's structured question tool, in the person's language: its `text`, then its options in the given order, the one marked `recommended` first. Low-risk and high-risk needs are separate questions; ask them separately and never recommend allowing a high-risk need.
5. Run the `command` of the option the person chose, exactly as given. An option without a command writes nothing. Write nothing the person did not choose.
6. Tell the person the `applies` line of the result: whether the change works now or after a restart. If the command fails, say so and go on.
7. After "Skip for now", do not run this step again in the session.

## Purpose

Operate git in a **safe, controlled** way: commit what the person asks for and propose the rest, respect the branch model, and **never** run destructive or publishing operations without the user's explicit request.

Related offers, all optional: the `resolving-merge-conflicts` skill covers a merge already in progress; the `technical-writing` skill covers the commit and PR prose; the `reviewing-code` skill covers diff discipline; the `github-workflows` skill covers workflow files and deployments.

## Knowledge

### Operations forbidden without an explicit user request

Any command that discards uncommitted work, deletes a ref or branch, rewrites history or changes a remote. The AI **never** runs them on its own initiative. At least:

- `git commit` (includes `--amend`)
- `git push` (never `--force`; `--force-with-lease` only on explicit request, on a branch nobody else uses) · `git push --delete` / `git push <remote> :<branch>`
- `git merge` · `git rebase` · `git cherry-pick`
- `git tag` (create, edit or delete)
- `git reset --hard` · `git restore <path>` and `git restore .` · `git checkout -- <path>` and `git checkout -- .` · `git clean` (any flags)
- `git stash` (when there is uncommitted work) · `git stash drop` · `git stash clear`
- `git branch -D` · `git worktree remove --force` · `git update-ref -d`
- `git filter-repo` · `git reflog expire`

And **always** forbidden, even when the user asks for a commit: `--no-verify` (respect the pre-commit hooks), `--force` / `-f` on push (use `--force-with-lease` per above), `Co-Authored-By` trailers, model signatures.

A skill alone does not hold the trailer rule: a host can add its own attribution instruction to every session. In Claude Code, set `"attribution": {"commit": "", "pr": ""}` in the settings (it supersedes the deprecated `includeCoAuthoredBy`).

A plan, a workflow or a subagent skill that schedules a commit per task is not the person's request: each such commit is proposed and waits, as described below.

Facing a wrong branch or a needed-but-unrequested commit: **hand control back to the user** — the user decides, never the AI. A merge already in progress may be resolved (if the `resolving-merge-conflicts` skill is available, it covers that), but starting a new merge still requires the person's request.

### Read-only operations (always allowed, no asking)

`status` · `log` · `diff` · `branch --show-current` · `branch -a` · `rev-parse` · `show` · `ls-files -u` · `merge-base` · `grep`.

### Commits — a request commits, anything else proposes

An explicit request that names the commit ("commit this", "save this as a commit") is the approval. Propose and wait instead when:

- nothing asked for the commit (including a plan, workflow or subagent skill that schedules one);
- the request leaves the scope open: another person's or session's changes in the tree, files that may hold secrets or personal data, or an "everything" that would sweep unrelated work.

Steps:

1. Resolve the repo state (what changed, on which branch), inspect `git diff --cached` and identify the exact files belonging to this work. Do not include another person's changes. If files outside this work are already staged, show them and ask; never unstage them yourself.
2. Verify the branch against its declaration and that hooks will run, in both cases.
3. **With an explicit request and a clear scope**, go to step 4 and report the paths and the message in the same answer. **Otherwise propose** those paths and the commit message (canonical format below) and wait for approval. Ask with the host's structured question tool when it has one, the recommended option first (commit as proposed, adjust, do not commit); otherwise as a labeled list.
4. Recheck the branch, then stage and commit this work's paths in one command with an explicit pathspec, and check the result with `git log -1 --stat`. Respect hooks (no `--no-verify`).

   ```
   git add -- <paths> && git commit -m "<msg>" -- <paths>
   ```

   The pathspec keeps out whatever the user or another session staged, also between your check and your commit; a bare `git commit` takes the whole index.

   `git commit -- <paths>` commits the working-tree content of those paths, so it drops a partial staging (`git add -p`). If the user staged only some hunks of a path (both `git diff --cached` and `git diff` show it), say so and commit that path's index state instead: `git commit` without a pathspec, after confirming that the index holds only this work.
5. Nothing to commit → silent skip; report in chat.

Read a precondition in its own command and decide with its result in front of you: a check chained to the commit it should gate cannot stop it.

**Exact message**: if the user provides `-m "..."`, use that message instead of writing another; it does not authorize unrelated paths. The same rules decide whether to commit at once or propose first.

A commit request never covers push, amend, force or a history rewrite: each keeps needing its own explicit request.

### Canonical message format

- **A single line**, short (≤72 chars suggested), descriptive (what changes, not how).
- Name the change, not the process that produced it: no session names, plan or task numbers, unless the repository's convention asks for a ticket id.
- Conventional Commits prefix **optional** (`feat:` `fix:` `docs:` `chore:` `refactor:` `test:`).
- **Forbidden unless the repository's documented convention requires it**: a body, trailers (e.g. `Signed-off-by` for DCO, a `BREAKING CHANGE:` footer), emojis (also allowed when explicitly requested).
- **Always forbidden**: `Co-Authored-By` trailers, model signatures, `--no-verify`.

Valid:
```
add email validation to sign-up
feat: new CSV export endpoint
fix: timeout when loading listings
```

The message's prose follows plain technical-writing rules (short sentence, "what + why", no jargon); if the `technical-writing` skill is available, it covers them. Never duplicated here.

### Branch model

Use the repository's declared base and work branch, not a branch inferred from the current checkout. Do not impose one repository's branch names or a shared multi-repo name on unrelated repos. An acquired isolation worktree may use its own declared branch name.

### Branch verification before editing (gate)

Never assume the expected branch from the current one (the user may have switched it by hand). Before creating/resuming work or starting to edit, read the repo's instructions or task's declared branch, then verify `git branch --show-current` and `git status --porcelain` **in each affected checkout** against that declaration (or the owning isolation worktree). Verify again before the first write of **every round of edits**, even when the previous round ended well: between two turns the user may have merged and left the checkout on an integration branch. If no branch is declared, ask rather than invent one:

- **Wrong + clean** → propose `git checkout <branch>` (still confirm; never create/switch silently).
- **Wrong + dirty** (uncommitted changes) → **PAUSE** for manual resolution. Never auto `stash`/`reset`/`checkout`/`clean`.
- **Analysis turning into edits** → propose creating the declared work branch before the first Edit; switching a clean checkout still needs confirmation.
- **Multi-repo**: check each source against its *own* declaration; the workspace checkout is not a proxy. Recheck branch and dirty state before a Git mutation in a shared clone.
- **On an integration branch with edits already made** → stop and ask; never "edit now and move it later".

### What a push starts

A push can start tests, a build or a deployment. Before a requested push:

1. Read the workflows that start on a push to that branch, in `.github/workflows/`.
2. Say what the push would run. When it deploys or publishes, name it before pushing, even when the person already asked for the push.
3. When the change is documentation alone and no path filter leaves it out, say that the push would still run those workflows, and offer the filter. Editing a pipeline needs its own explicit yes.
4. `[skip ci]` in the message of the last commit of the push stops the workflows that push would start. Use it only when the person chooses it, and say that nothing will verify that push.
5. After the push, check what ran on the pushed commit, with `gh run list` when it is available, and report a run nobody expected.

Never push to find out: a deployment that restarts a service is not undone by a later commit. The `github-workflows` skill, if available, covers the path filter, the templates and the operations.

### Commands that mislead

- **`git -C <path>` over `cd`** in a compound command: a `cd` that persists or fails sends the next commit to the wrong repository.
- **Before a requested push**, list what will go with `git log origin/<branch>..HEAD`: other sessions may have left commits there.
- **A branch created from a remote ref tracks it.** After `git branch feature/x origin/<production>` (or `git worktree add -b`), a bare `git push` targets that remote branch. Run `git branch --unset-upstream` at once and check with `git rev-parse --abbrev-ref <branch>@{upstream}`.
- **`git pull` with several refspecs** makes an octopus merge, which can fast-forward the current branch to another branch's tip. Propose `git config pull.ff only` for repositories with a protected branch; a new clone does not inherit it.
- **Reverting a merge.** `git revert -m <n>` keeps parent `n`: check which parent is the release line before choosing. Merging the same branch again later brings nothing back until the revert itself is reverted; verify by content (`git diff`), not by ancestry.
- **A tool error is not evidence of absence.** `git rev-parse --short <a> <b>` fails with two refs whether or not they exist. Check one ref at a time with `git rev-parse --verify --quiet <ref>`.

## Output

Nothing on disk beyond the commits. It produces commits **only** when the person asks for them or approves a proposal; never push, tag, or merge without an explicit request.
