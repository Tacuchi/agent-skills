# coding-standards 2.0.0

Publishes the stack-agnostic coding rules a model does not apply on its own: fit the repository's existing patterns, fail fast, never silence errors or read a failed lookup as empty, error messages that name the expected shape and what arrived, no process identifiers in code, one source for a repeated list, reuse before duplicating with the rule of three, explicit dependency injection, framework-first UI and the FE-BE contract. It needs no other skill; the skills it mentions are optional complements.

Version 2.0.0 rewrites the `description`, so a host activates it on different text; that is why it is a major version. Injection now accepts the framework's injection function (such as Angular `inject()`) next to the constructor. The rule that new database functions start by returning a mock is removed, as are the rules every current model already applies. The FE-BE verb and DTO contract moved to `references/fe-be-contract.md`. The UI rule is scoped to changing an existing app's UI.

Acquire the whole `coding-standards` directory from `Tacuchi/agent-skills` once the ref `skill/coding-standards/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
