# notion-project-board changelog

## [2.0.1] — 2026-12-06

- `references/notion-steps.md`: the pagination warning now describes what a partial read does in 2.0.0, listing work as without a card, instead of the 1.0.0 behavior of proposing duplicate cards.

## [2.0.0] — 2026-12-06

- **Breaking:** a sync no longer creates cards. Pending specs and open plans without a card come back in a new `untracked` list, shown to the person as without a card. A `new_card` key in the configuration is ignored.
- Optional roles: a `discarded` state, `evidence` and `closes_project` on cards, and `last_activity` on projects. `check` validates them only when configured; a board without them works as before.
- A sync moves the card of an abandoned spec to the discarded state, never moves a discarded card, proposes the closing plan and commit as evidence when the card has none, and proposes the newest commit day of the hub and of each `--source` as the project's last activity.
- A report counts discarded cards apart and never as open, and gives `progress` over the cards that close a project.
- `references/notion-steps.md` explains how to read rows when the Notion plan does not allow querying a base: search the base with an empty query and fetch each page.

## [1.0.0] — 2026-12-05

- First version. Keeps a Notion project board in step with the numbered specs and plans of a repository through three procedures: set up a board or adopt an existing one, sync a hub, and report status.
- Includes `scripts/board.mjs` (Node, no dependencies) with `check`, `diff` and `report`. It reads the spec and plan documents itself, computes from files and never talks to Notion.
- Includes `references/board-contract.md` (roles, states, views and the configuration file) and `references/notion-steps.md` (value formats and traps of the Notion tools).
