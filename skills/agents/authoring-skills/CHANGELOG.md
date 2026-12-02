# authoring-skills changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten: one clause of capability, then "Use when" with the words users type, then one negative-scope clause, in 467 characters. The pointers to sibling skills move to the body. A changed description is a major version.
- New description rules: the name charset of the standard; no angle brackets or XML, because Claude Code shows `<repo>` as `&lt;repo&gt;`; the listing budgets of Claude Code, Codex and Antigravity, and the target of 400 to 600 characters; the description names the capability in one clause and never summarizes the steps; this repository's rule between the "triggers only" and the "pushy" conventions.
- "Third person, imperative" becomes "third person, present tense". The claim that activation is keyword matching is replaced by the documented tendency to under-trigger.
- Gating a side-effecting skill names the mechanism: `disable-model-invocation: true` in Claude Code, `policy.allow_implicit_invocation: false` in Codex.
- New section "Validate behavior": a baseline run without the skill, then with it, on the weakest target model. Frontmatter is validated with `skills-ref validate`. A reference over 100 lines opens with a table of contents.

## [1.1.0] — 2026-11-14

- The description section states the standard's limits: `name` of at most 64 characters and equal to the folder name, `description` of at most 1024 characters, a version in `metadata.version`, and the description written as a quoted string.
- The body section adds two rules: the floor goes inline, and commands run as written.
- New gotchas: a skill is episodic, so a rule for every turn or for subagents needs a hook or the repository's instruction file; one `SKILL.md` per skill folder.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention authoring-skills and generalized: the direct loads of house skills, now optional mentions.
