# system-diagrams changelog

## [3.0.0] — 2026-12-02

- The `description` is quoted and rewritten in 446 characters: it names the words people use (C4, Mermaid, Structurizr, sequence diagram, architecture diagram) and states what it is not for: documenting a whole repository, an explorable HTML page, a Structurizr workspace kept as a model, or a whiteboard. A changed description is a major version.
- The Structurizr guidance names the current tooling and its `validate`, `export` and `local` commands; the old `structurizr-cli` is archived.
- Archify is named as a third engine for an interactive page, run with its update check off so that rendering makes no network call.
- The Mermaid C4 row names `UpdateLayoutConfig` and `UpdateRelStyle` for crowded views.
- The delivery section points to the `project-docs` skill for documenting a whole repository.

## [2.0.0] — 2026-09-29

- The skill, its guide, its example and its history are now in English. The `description` the host uses to activate it changes, so this is a major version.
- The guide is renamed to `references/c4-and-engines.md` and the example to `assets/example-flow.md`. The rules are unchanged.

## [1.1.0] — 2026-09-28

- Adds engine selection, C4 templates for context, containers and components, and formal DSL; a remote view only with explicit consent.

## [1.0.0] — 2026-09-28

- First standalone guide to evidence-backed diagrams and local rendering, with no remote transmission by default.
