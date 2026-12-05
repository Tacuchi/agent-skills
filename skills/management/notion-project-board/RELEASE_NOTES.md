# notion-project-board 1.0.0

First version. An agent with this skill keeps a high-level project board in Notion true to the numbered specs and plans each repository keeps in `docs/specs` and `docs/plans`: it proposes one card per pending spec or open plan, moves cards forward by the hub's real state, leaves what a person set by hand alone, and writes only after one approval of the whole list. It also sets up a new board or adopts an existing one in any language, and gives a status report whose counts come from the script.

Includes `scripts/board.mjs` and two reference guides (`references/board-contract.md`, `references/notion-steps.md`). It needs Node 20 or newer and Notion tools on the host, such as the Notion MCP server. It needs no other skill and stores no key.

Acquire the whole `notion-project-board` directory (including `references/` and `scripts/`) from `Tacuchi/agent-skills` once the ref `skill/notion-project-board/v1.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
