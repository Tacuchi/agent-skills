# reviewing-code 3.0.0

Publishes the diff discipline and task closure: one concern per diff, a diff too big to review in one pass split into steps, apply when asked or propose when the scope is open, a closure gate over comments, complexity, dead code, silenced errors and relaxed checks, and records of non-obvious decisions and new dependencies where the repository keeps them. It needs no other skill; the skills it mentions are optional complements.

Version 3.0.0 rewrites the `description`, so a host activates it on different text; that is why it is a major version. The bug-hunting method "Review by refutation" is removed, since the host's own code review covers it; only the check that a delegated review really ran stays, in the closure gate. The fixed limit of 5 files becomes "too big to review in one pass", and the branch check points to the `git-conventions` skill. An explicit request to apply a fix is now the approval: the fix is applied and the diff shown in the same answer; the skill proposes and waits only when nothing asked for the change or the scope is open (another person's or session's work in the tree, files that may hold secrets or personal data, an "everything" that would sweep in unrelated work).

Acquire the whole `reviewing-code` directory from `Tacuchi/agent-skills` once the ref `skill/reviewing-code/v3.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
