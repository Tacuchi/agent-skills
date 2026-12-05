# notion-project-board changelog

## [1.0.0] — 2026-12-05

- First version. Keeps a Notion project board in step with the numbered specs and plans of a repository through three procedures: set up a board or adopt an existing one, sync a hub, and report status.
- Includes `scripts/board.mjs` (Node, no dependencies) with `check`, `diff` and `report`. It reads the spec and plan documents itself, computes from files and never talks to Notion.
- Includes `references/board-contract.md` (roles, states, views and the configuration file) and `references/notion-steps.md` (value formats and traps of the Notion tools).
