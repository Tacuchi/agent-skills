# reviewing-code changelog

## [3.0.0] — 2026-12-02

- The `description` is rewritten around diff discipline: one concern per diff, a diff too big to review in one pass split into steps, the closure gate and readiness. It names its seam with the host's own code review and simplify command. The text a host matches to activate it changes, so this is a major version.
- Removed the "Review by refutation" method: hunting bugs is the host's code review's job, as the 2.0.0 description already said. The line "a delegated review that did not run found nothing" moved to the closure gate.
- The fixed threshold of more than 5 touched files is replaced by a diff too big to review in one pass.
- The branch check now points to the branch gate of the `git-conventions` skill instead of keeping a weaker copy.
- Decisions are recorded where the repository keeps them (the `project-docs` and `technical-writing` skills, if available); a new dependency lands in the manifest and lockfile in the same diff.
- The regression test rule is one line that points to the `software-testing` skill.
- "Propose-then-execute" becomes "Apply or propose": an explicit request to apply a fix is the approval, so the fix is applied and the diff shown in the same answer. The skill proposes and waits only when nothing asked for the change or the scope is open: another person's or session's work in the tree, files that may hold secrets or personal data, or an "everything" that would sweep in unrelated work.

## [2.0.0] — 2026-11-16

- The `description` narrows the skill to diff hygiene and readiness. It drops the bare 'review this' trigger and says it is not for hunting bugs or judging a change's logic, safety or performance, which a quality review skill or the host's code review covers. The text a host matches to activate it changes, so this is a major version. The rules are unchanged.

## [1.1.0] — 2026-11-14

- New section "Review by refutation": attack what the change promises with concrete inputs, cover instead of sampling, ask what an unmatched argument does, check findings by running them, weigh suggestions before applying them, and confirm that a delegated reviewer ran.
- The closure gate flags a check relaxed so that it passes.
- The confirmation is asked with the host's structured question tool when it has one.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own code review convention and generalized: the harness-specific question mechanism was removed, the decision record labels are in English, and mentions of other skills use the new names and are optional.
