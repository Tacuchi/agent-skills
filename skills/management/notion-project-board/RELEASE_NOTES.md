# notion-project-board 2.0.1

A documentation fix. The pagination warning in `references/notion-steps.md` still described the 1.0.0 behavior: a sync that read half the board proposed cards that already existed. Since 2.0.0 a sync creates no cards, so the warning now says what really happens: work that already has a card is listed as without a card. The script and the procedures do not change.

It needs Node 20 or newer, git, and Notion tools on the host, such as the Notion MCP server. It needs no other skill and stores no key.

Acquire the whole `notion-project-board` directory (including `references/` and `scripts/`) from `Tacuchi/agent-skills` once the ref `skill/notion-project-board/v2.0.1` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
