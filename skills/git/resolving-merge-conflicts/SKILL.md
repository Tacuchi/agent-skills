---
name: resolving-merge-conflicts
description: "Use when a Git merge is in progress, a file has merge conflict markers, or the user asks to resolve, resume, or diagnose merge conflicts in any repository. Inspect the merge base, ours, theirs and their intent before choosing; resolve selected files incrementally, preserve unrelated changes, ask about ambiguous hunks, and run the merged checkout's build and tests before proposing an approved commit. Works with Git alone, including after an interrupted merge. For general commit/branch rules, use the `git-conventions` skill if available; follow the repository's own instructions for branch directions."
---

# Resolving merge conflicts

## Step 0 — Permissions this skill uses

Run this once, when the skill loads and before its other steps. It keeps the session from stopping on a prompt for a command this skill is known to run. It is not a security check: the host and its hooks still decide.

1. Run `node <skill dir>/scripts/permissions.mjs check --root <session folder> --host <claude|codex|agy>`. `<skill dir>` is the folder of this `SKILL.md`; `<session folder>` is the folder where the session started; the host is the one you run in.
2. If `node` is missing or the command fails, say so, list the needs in `<skill dir>/permissions.json` and go on with the skill.
3. Read `hosts.<host>` in the output. Show its `notice` when there is one.
4. Ask each entry of its `questions` with the host's structured question tool, in the person's language: its `text`, then its options in the given order, the one marked `recommended` first. Low-risk and high-risk needs are separate questions; ask them separately and never recommend allowing a high-risk need.
5. Run the `command` of the option the person chose, exactly as given. An option without a command writes nothing. Write nothing the person did not choose.
6. Tell the person the `applies` line of the result: whether the change works now or after a restart. If the command fails, say so and go on.
7. After "Skip for now", do not run this step again in the session.

## Boundary

- Resolve a **merge already in progress** in the affected Git checkout.
- A request to *start* a merge is a separate decision: inspect the branch and ask for its explicit authorization first.
- This skill uses Git and the repository's own instructions and runners; no workspace manager, plugin or particular host installation is required.
- A rebase or cherry-pick in progress follows the same discipline with the differences in "Rebase and cherry-pick" below. Never treat one as a merge: `REBASE_HEAD` / `CHERRY_PICK_HEAD` have different exits.

## Inspect before editing

1. Read the state in the affected checkout:
   - `git status --short --branch` and `git status`.
   - `git rev-parse --git-path MERGE_HEAD`, then check that the returned file exists.
   - `git rev-parse HEAD` and `git rev-parse MERGE_HEAD`.
   - `git ls-files -u` and `git diff --name-only --diff-filter=U`.
   - If there is no `MERGE_HEAD`, report the actual state.
   - If `MERGE_HEAD` exists but no unmerged paths remain, resume at the closing checks (not a new merge).
2. Identify the sides of each unmerged path:
   - `git merge-base --all HEAD MERGE_HEAD` identifies ancestry.
   - **Several bases** mean the index's `:1:` may be Git's *virtual* base: inspect each base with `git show <base>:<path>` where present, and ask if their intent is unclear.
   - With one base, `git show :1:<path>` is the index base.
   - For each unmerged path, inspect `git ls-files -u -- <path>`, `git show :2:<path>` (ours, current branch) and `git show :3:<path>` (theirs, incoming branch).
   - For a text path still unmerged, `git checkout --conflict=zdiff3 -- <path>` shows the base inline instead of three `git show` calls. It rewrites only that file's markers; run it before any manual edit.
   - A missing stage denotes add/delete and cannot be selected as a file.
   - Binary paths need explicit evidence for retaining an intact side or deleting the file.
3. Establish intent and foreign work:
   - Read the neighboring code, relevant commits (`git log --oneline --all -- <path>`) and repository instructions.
   - Identify what each side intended, including a rename or a deletion; never choose a whole side just because it is shorter.
   - Inventory cleanly merged files that depend on the conflict.
   - Inventory pre-existing staged, unstaged and untracked work. Name foreign work before any edit; do not overwrite, stash, reset, clean or stage it.

## Resolve in small, reversible steps

- For an unambiguous path, edit only that path to integrate both intents; preserve encoding, line endings and executable mode.
- A justified intact-side selection for a binary or add/delete conflict still needs the user's intended result.
- Check `git diff --check -- <path>`, inspect the file and stage only this resolved path with `git add -- <path>` (or `git rm -- <path>` for a justified deletion). Never stage all files with `git add .`.
- Lockfiles and generated files (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `poetry.lock`, `Cargo.lock`, generated code): resolve the source manifest first, then regenerate with the repository's own command and stage the regenerated file; never hand-merge their hunks.
- A subset is enough: rerun `git ls-files -u` and `git status` after each application.
- Record what was resolved, what remains and what was untouched; the index plus `MERGE_HEAD` are the resume state after an interruption. Resolve another path later without reapplying work already staged.
- If the right behavior, a binary side, a missing stage or a semantic adjustment is ambiguous, **stop on that path**:
  - Show base/ours/theirs with the consequence of each plausible choice.
  - Wait for the person's written decision; leave `MERGE_HEAD`, index and files intact.
  - You may continue independent, unambiguous paths first.
- To change a cleanly merged related file, inspect its staged and worktree versions and establish ownership before editing or staging it.
- If the merge itself must be abandoned, explain the effect and request separate authorization for `git merge --abort`; never use it as an automatic recovery.

## Rebase and cherry-pick

- Detect the operation: `git rev-parse --git-path REBASE_HEAD` or `git rev-parse --git-path CHERRY_PICK_HEAD`, then check that the file exists. `git status` also names it.
- Inspect, resolve and stage paths exactly as above, with the commit being applied in place of `MERGE_HEAD`.
- **Rebase swaps the sides**: `:2:` (ours) is the upstream plus the commits already replayed, and `:3:` (theirs) is your commit being replayed.
- **Cherry-pick keeps them**: `:2:` is the current branch and `:3:` is the picked commit.
- Run the build and tests of the closing checks before continuing when the repository's instructions ask for it, and always before the last step.
- Continue only after the person approves: `git rebase --continue` or `git cherry-pick --continue`. Each continue may stop on the next commit; inspect again.
- Never use `--skip`: it drops the commit being applied. `git rebase --abort` and `git cherry-pick --abort` need separate authorization, like `git merge --abort`.

## What a clean auto-merge can still break

Git reporting no conflict does not make the result right.

- An auto-merge can drop an import, a parameter or a method from one side, duplicate a block that the other side moved, or accept a rename on one branch and new calls to the old name on the other. Build the merged tree even when no path conflicted: the compiler is the only detector.
- With crossed bases, a merge can bring back, with no conflict, something one branch deleted. Review the deletions by hand.
- Markers may already be committed in either branch, from an earlier merge or a stash pop. Look for them before trusting the result: `git grep -n -e '^<<<<<<< ' -e '^>>>>>>> ' -- .`
- `git checkout --ours -- <path>` (or `--theirs`) leaves the path unmerged: it still needs `git add -- <path>`.
- Normalize line endings on both sides before measuring one against `:2:` or `:3:`: a CRLF/LF difference makes every line look changed.

## Close only after checking the *merged* checkout

1. Check the index and the worktree:
   - `git ls-files -u` must be empty; `git diff --check` and `git diff --cached --check` must pass.
   - Read `git status`, `git diff --cached --stat` and `git diff --cached` for the whole merge, including changes Git staged automatically.
   - Identify any unrelated staged files and unstaged or untracked work; do not include somebody else's work.
   - The test runner reads the worktree: if it differs materially from the staged merge, reconcile your own changes and pause on foreign changes rather than claiming the staged result was tested.
2. Build and test the merged checkout:
   - Discover the **versioned** build and test commands of the destination repo (its pipeline, package scripts, wrapper or instructions).
   - Run both on this merged checkout, not on the source branch.
   - If a command is undeclared or cannot run, report the blocker and leave the merge open.
   - If a failure is claimed pre-existing, demonstrate it with the same command on an untouched base separately; do not discard the merge to test that claim.
   - After fixes, rerun affected checks and inspect status and index again.
3. Propose and commit:
   - Propose the exact included paths, a one-line message and the results of **both** commands.
   - Ask the person to approve the merge commit; do not create it while awaiting approval.
   - Once explicitly approved, recheck `MERGE_HEAD`, branch, `git ls-files -u` and staged paths, then commit with normal hooks (no `--no-verify`, amend or push).
   - If state changed, stop and re-inspect instead of using a stale approval.
   - Report the new commit or, if still pending, the remaining paths and next action.
