# coding-standards changelog

## [2.0.0] — 2026-12-02

- The `description` is rewritten in third person, without capitals for emphasis, around the rules a model does not apply on its own; it no longer triggers on reviewing a finished diff. The text a host matches to activate it changes, so this is a major version.
- Injection: dependencies arrive through the constructor or the framework's injection function (such as Angular `inject()`), following the repository's style; mutable field or setter injection stays out. The earlier "always by constructor" contradicted the `angular-standards` skill and Angular's own style guide.
- Removed the rule that new database functions start by returning a mock: it contradicted "never return a mock or empty value".
- Removed rules every current model already applies (SOLID, small methods, composition over inheritance, the definitions of log levels).
- The FE-BE verb and DTO contract moved to `references/fe-be-contract.md`, read only when a change crosses frontend and backend; the rule against fallbacks that hide errors stays in `SKILL.md`.
- The UI rule applies when changing an existing app's UI; for a new visual design or a redesign, a design skill sets the direction and the result still reuses the installed framework's components.

## [1.1.0] — 2026-11-14

- The `description` is shortened to fit the 1024-character limit of the skills standard; its meaning does not change.
- New rules: keep process identifiers (plan, task, ticket, acceptance criterion) out of code, tests and user-facing text; a failed read is not an empty result; an error message names the expected shape, the valid values and what arrived; one source for a list.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention coding-standards and generalized: the company house style (a mandated domain language), company table prefixes and API envelope names, and company-specific skill names were removed; mentions of other skills are optional.
