# Paradev adapter

Paradev, formerly Superset, ships `paradev` and the compatibility alias `superset`. Checked against the [vendor guide](https://docs.paradev.com/cli/getting-started), [CLI reference](https://docs.paradev.com/cli/cli-reference) and release desktop-v2.0.13 command definitions on 2026-12-02. Check the installed subcommand help before acting. If the CLI or an authenticated organization is unavailable, report the missing precondition.

## Identify and place

Older terminal integrations named the current terminal, pane, tab and workspace with `SUPERSET_TERMINAL_ID`, `SUPERSET_PANE_ID`, `SUPERSET_TAB_ID` and `SUPERSET_WORKSPACE_ID`. Confirm those IDs before use. Inspect the authorized workspace with `paradev snapshot --workspace <w>`, `paradev panes list --workspace <w>` or `paradev terminals list --workspace <w> --local`.

Pane commands default to the local host and accept `--host`. For local terminal, agent and workspace operations that offer `--local`, pass it explicitly. Otherwise several of them default to cloud when the account has cloud workspaces. Creating a workspace normally creates a worktree; `--checkout local` selects the project's checkout.

| Operation | Command for the selected workspace |
|---|---|
| New tab | `paradev panes new-tab --workspace <w>`; `--focus` selects it. |
| Cut and align | `paradev panes split --workspace <w> --pane <p> --direction right` (also left, down or up). `paradev panes equalize --workspace <w> --tab <tab>` balances it. `paradev panes resize --workspace <w> --pane <p> --ratio <fraction>` takes 0.05–0.95. |
| Start | `paradev agents create --workspace <w> --local --agent <preset> --prompt "<brief>"` starts work immediately. Keep the returned session ID for the terminal selector. For a plain shell use the targeted send below, then verify the banner. |
| Send or answer | `paradev terminals send --workspace <w> --local --terminal <t> --text "<message>"`. Use `--no-submit` to stage text. For an authorized dialog choice, use `--keys <keys>` in place of text and inspect the new state. |
| Read and verify | `paradev terminals read --workspace <w> --local --terminal <t> --max-lines <n>` reads the screen. `paradev agents read --workspace <w> --local --terminal <t>` reads the transcript; `paradev agents explain --workspace <w> --local --terminal <t>` explains the state. |
| Wait | `paradev agents wait --workspace <w> --local --terminal <t> --until settled --timeout <seconds>`. A targeted send can also take `--wait --until settled`. Use `paradev terminals wait --workspace <w> --local --terminal <t> --match <regex>` for a specific output signal. |
| Relocate or close | Re-list by workspace and saved terminal/pane ID, then check the assignment. `paradev panes close --workspace <w> --pane <p>` closes the selected pane; add `--keep-terminal` when its process should stay live. |

Map `working`, `blocked` and `idle` to their like-named states. On `settled`, read the output for a finished turn (`done`) or an unanswered request (`blocked`). Starting, exited or absent state is `unknown` until verified. Advanced placement and scheduled automations require the person's scope. Measure an owned visible grid in plain shells with `stty size` before launch when its size matters.
