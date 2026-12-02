---
name: reviewing-code
description: "Keeps a change reviewable and ready to integrate: one concern per diff, refactor apart from feature, a diff too big to review in one pass split into steps, and a closure gate over redundant comments, complexity, dead code, silenced errors and relaxed checks. Use when the user says clean up, is this ready, before I commit, split this change, or closes a task. Not for hunting bugs or judging logic, safety or performance, which the host's own code review covers, nor for applying cleanups wholesale, which the host's simplify command covers."
---

# reviewing-code — Diff review and task closure

## Purpose

The discipline of **checking a change** before applying or integrating it: the diff must be atomic, reviewable and clean. It applies at readiness and task closure — **not** while writing code (that is the `coding-standards` skill, if available), and not to hunt bugs, which the host's own code review covers. It contributes the review criteria; the consumer writes the code and the commit.

Optional complements, if available: the `coding-standards` skill (and the stack skill); the `security-practices` skill for secrets, SQL injection or PII; the `git-conventions` skill for the branch and the commit.

## Knowledge

### Atomic, single-intent diff

- **One concern per diff** — separate refactor from feature from fix. A mixed change gets split into distinct commits/diffs.
- **Too big to review in one pass → split** — when a reviewer cannot hold the whole diff in mind (many files with unrelated edits, or mechanical and logical edits together), split it into sub-steps that each build and pass tests.
- Massive refactors (rename, file moves, reformatting) go **in their own isolated diff**, never mixed with new logic.
- Extracting a repeated pattern to `shared/` (FE) or `common/`/`util/` (BE) is proposed as a **separate diff**, never embedded in the feature.

### Apply or propose

- **An explicit request is the approval.** When the request already asks to apply the fix or cleanup, apply it and show the diff in the same answer.
- **Propose and wait** only when nothing asked for the change, or when the scope is open:
  - the tree holds another person's or another session's work;
  - the files may hold secrets or personal data;
  - an "everything" or "clean it all up" would sweep in unrelated work.
- To propose: show a **short diff** and ask with the host's structured question tool when it has one, the recommended option first; otherwise as a labeled list.
- Keep to what was asked: if the scope grows beyond it, pause and ask before applying more.
- In plan-mode / read-only sandboxes: describe what would be done, do not edit.

### Closure quality gate

Before declaring a task closed, inspect the diff (skipped when no source is dirty):

- **Redundant comments** — a comment repeating the code gets deleted; comments only explain the "why".
- **Cognitive complexity** — deep nesting, long methods, convoluted conditionals → simplify (early returns, extract method). If available, see the `coding-standards` skill.
- **Dead code** — unused imports/variables/branches, leftover `console.log`/`System.out.println` debugging, declared-but-unused dependencies (e.g. ModelMapper/Dozer declared and never used).
- **Anti-patterns** — silenced errors (`catchError(() => of([]))`, try/catch returning a mock), `e.printStackTrace()`, hidden fallbacks, committed prod secrets/creds (the latter: flag with a comment, never replace; if available, see the `security-practices` skill).
- **A relaxed check** — an exception, a `continue` or a skip added to a guard or a test so that it passes is as suspect as a deleted test: ask which defect would now go unnoticed.
- **A delegated review that did not run found nothing** — confirm the reviewer ran before reading "no findings", and give it one named case.

### Branch

Before applying an approved diff, run the branch gate of the `git-conventions` skill if available; otherwise confirm `git branch --show-current` matches the branch the task declares.

### Decision and dependency record

- Record a non-obvious decision where the repository keeps them (if available, the `project-docs` skill: `docs/decisions/`; format: the `technical-writing` skill).
- A new dependency lands in the manifest and lockfile in the same diff; add it to a dependency/NOTICE file only if the repository already keeps one.

### Functional verification of the change

- A bugfix carries a red-then-green regression test (the `software-testing` skill, if available).
- Confirm the change does what the task asks, not merely that it compiles.

## Output

None of its own on disk. The skill contributes the review criteria; the consumer applies the diff (directly when the request asked for it, after approval otherwise), and the commit follows the repository's conventions (the `git-conventions` skill, if available).
