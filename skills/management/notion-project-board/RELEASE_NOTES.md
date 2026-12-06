# notion-project-board 2.0.0

A sync now follows a board where cards are created by hand before their spec. It moves the cards that exist and lists pending work without a card instead of creating one; this is the breaking change. A board can also map a discarded state, an evidence field, a box that marks the cards that close a project, and a last-activity date on projects. A sync then discards the card of an abandoned spec, fills empty evidence with the closing plan and commit, and keeps the project's last activity current, and a report keeps discarded cards apart and gives progress over the marked cards. Every new role is optional: a 1.0.0 board keeps working.

When the person's Notion plan does not allow querying the rows of a base, the agent reads them by searching the base and fetching each page, and reaches the same rows.

It needs Node 20 or newer, git, and Notion tools on the host, such as the Notion MCP server. It needs no other skill and stores no key.

Acquire the whole `notion-project-board` directory (including `references/` and `scripts/`) from `Tacuchi/agent-skills` once the ref `skill/notion-project-board/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
