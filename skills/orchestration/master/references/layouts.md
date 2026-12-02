# Even layouts in any orchestrator

Read this for a visible grid or to select the host's structured alternative. Use current installed help for operations. The geometry figures below are historical macOS measurements from November 2026.

## Where the agents go

- Your own tab stays whole: never split it, in any orchestrator.
- Create a tab for the agents, named after the task, and build the grid there. One agent still gets its own tab.
- Up to four agents share a tab; more go to further tabs with the same patterns.
- Count agents only: your own pane is in none of these tabs.
- **Every agents' tab ends even**: rows of equal height and, inside each row, panes of equal width, measured before any agent starts. No pane may be larger than its neighbors with space left over.
- The pane a new tab starts with is A.

| Agents in the tab | Layout |
|---|---|
| 1 | the whole tab |
| 2 | two columns, or two rows if the tab is taller than wide |
| 3 | two rows: two panes on top, one full-width pane below |
| 4 | two rows of two |
| 5 to 8 | several tabs with the patterns above: 3+2, 3+3, 4+3, 4+4 |

Never cut three columns: halving leaves 50/25/25. Where the orchestrator can size panes, even out a row with that command instead of rebuilding it.

## Why these layouts

A split halves the pane in Herdr and in Orca. Measured in a Herdr tab 129 columns wide:

| Cuts | Result | Even |
|---|---|---|
| A right | 62 / 62 | yes |
| A right, then the new pane right | 62 / 29 / 29 | no |
| A right, then each half down | four panes of 62 × 15 | yes |
| A down, then the top pane right | 62 + 62 on top, 129 below, all 15 rows | yes |

Orca behaves the same way: in a tab of 122 columns and 61 rows, two rows of two give four panes of 59 × 30, and a third cut in a row gives 59 / 28 / 28. It has no size command, so three equal columns cannot be built there. Herdr can size panes from `herdr-app` 0.1.15: the same weight on every pane of a row makes them equal (71 / 33 / 33 became 46 / 46 / 46 in a 148-column tab). The layouts below stay the default because they need no resizing and work in every orchestrator; use sizing to fix a row that came out uneven. Dragging a divider with the mouse would work, but it drives the person's desktop, so the master never does it.

## Minimum pane size

The profile sets the minimum (default 60 columns × 14 rows). When the tab is shown, measure it before cutting. If it is hidden, defer measurement and report the uncertainty. If the layout for the agent count would give a pane below the minimum, use fewer agents per tab and open another tab with one of the even layouts.

## Cut order per agent count

Name the first pane of the agents' tab A. Every cut halves the pane named in it.

| Agents | Cuts |
|---|---|
| 2 | A side by side → B |
| 3 | A stacked → C (below); then A side by side → B. Top: A and B; bottom: C, full width |
| 4 | A side by side → B; A stacked → C; B stacked → D |

## Herdr Core and Herdr app

Installed guides checked on 2026-12-02 with hc 0.1.23 and herdr-app 0.1.18. Read `hc --skill`, `herdr-app --skill` and `herdr-app commands` for the installed versions.

- Find your space, tab and pane by matching `$HC_TERMINAL_ID` in `herdr-app ls`; never pass that pane to `pane.split`. Create the worker tab in the agreed space with `herdr-app do tab.new --name <task> --space <space> --folder <dir> --focus false`. Record the new terminal and pane. The default reveals the tab.
- Create plain shells with `herdr-app do pane.split --direction right --pane <owned-pane>` or use `down`. For explicit folder/placement the app also offers `terminal.open`. Its registry lists `pane.swap` for repositioning. A split may inherit a different cwd; verify `foreground.cwd` in `hc get <terminal>` before launch.
- Measure `cols` and `rows` with `hc get` while the person is viewing that tab. Equalize a row with `herdr-app do layout.resize --id <pane> --weight <n>` for each of its panes.
- Observed on 2026-12-02: with the person viewing another space, `tab.select` did not reveal the agents' tab and a never-drawn pane reported 120 × 40. Preserve the person's view, use the documented cut order, report sizes as unmeasured and measure when the tab is shown.
- Launch interactively in a fresh plain shell, verify the banner with `hc read <terminal> --lines 0` and send the brief to that handle. Add `--no-daemon` to Codex launches, including templates.
- An app-created pane has no master-child relationship. Ask each worker for one completion message and use a background watcher for the agreed report files and targeted `hc get` states. `hc wait --children` covers actual children only.
- On relaunch, an `hc send` into a shell that already ran an agent was tagged as an hc message and rejected by the shell. Collect its output, verify the pane you own is idle, close it and cut a fresh pane.
- For a hidden worker, use `hc run --bg` with the task and check `first_message.sent`; child lifetime follows the parent unless `--outlive-parent` is selected. The window opt-in is the `herdr.space` label plus optional `herdr.tab`. Prefer app placement for an exact visible grid.
- Close an owned idle pane with `herdr-app do pane.close --pane <id>`, or an owned empty/idle workers' tab with `herdr-app do tab.close --id <tab> --confirmed true`. Check for unrelated terminals before closing a whole tab.

## Orca

Determine the executable through the installed Orca guide; outside Orca on Linux the IDE executable is normally `orca-ide`. Read its version-matched terminal guide before using it. The examples here use `orca`. Use the supervised guide for a result-bearing dispatch.

- Identify your own `ORCA_TERMINAL_HANDLE` and `ORCA_TAB_ID`. Target the local environment explicitly. `orca terminal create --environment local --worktree <selector> --title <task> --json` does not normally take focus; verify whether the UI adopted the returned handle. Use an existing registered workspace. Registering a folder is a durable change: ask the person first.
- Take the first handle from `result.terminal.handle`. Run `orca terminal split --environment local --terminal <handle> --direction vertical --json` for side-by-side panes, or use `horizontal` for stacked panes. Inspect the receipt for `result.split.handle`. On timeout use the returned `--retry-split <leafId>`.
- `terminal list --include-visual-layouts` returns topology. Read `stty size` from a plain shell in the shown tab for rows and columns; a pane in a tab that is not shown reported 24 × 80 or a stale size. Preserve the person's focus if it is hidden. Old Windows split timeouts and geometry measurements above are historical observations.
- Launch through `terminal send --terminal <handle> --text "<command>" --enter`, wait with `terminal wait --terminal <handle> --for tui-idle --timeout-ms 90000` and inspect `wait.satisfied`. Use `terminal read --terminal <handle> --screen --json` for the banner. Verify the returned source.
- For supervised work, use `orchestration worker-start --environment local`, the worker receipt and the host's wake mechanism. A chat worker may have no terminal. Use `orchestration worker-read --dispatch <id>`.
- `terminal close --terminal <handle> --tab` closes the whole tab. Close only an owned tab whose results are collected and whose panes are idle.

## Paradev

Read in the vendor's command reference, not exercised: check the first tab, the first cut and the first measurement before repeating them. The current CLI is `paradev` with `superset` as a compatibility alias. The [command reference](https://docs.paradev.com/cli/cli-reference) documents pane commands with required workspace and local host default. Workspace and terminal commands offering `--local` can default to cloud. Pin local placement for those calls.

- Identify the workspace, tab and pane from the installed terminal integration; older wrappers exposed `SUPERSET_WORKSPACE_ID`, `SUPERSET_TAB_ID` and `SUPERSET_PANE_ID`. Verify against the layout.
- Create with `paradev panes new-tab --workspace <w>` (optional `--focus`). Cut with `paradev panes split --workspace <w> --pane <p> --direction right` or `down`.
- `paradev panes equalize --workspace <w> --tab <tab>` evens the grid. `paradev panes resize --workspace <w> --pane <p> --ratio <fraction>` accepts 0.05–0.95.
- Measure via `paradev terminals send --workspace <w> --terminal <t> --local --text "stty size"` and `paradev terminals read --workspace <w> --terminal <t> --local`. Use the same targeted send/read for launch and banner verification.
- Close only an owned idle pane with `paradev panes close --workspace <w> --pane <p>`.

## T3 Code

Each worker is a thread. In the [v0.1.13 thread CLI](https://github.com/pingdotgg/t3code/blob/v0.1.13/apps/server/src/cli/thread.ts), starting a thread starts work. When the person requests a top-level thread, `t3 thread start <project> "<brief>" --provider <id> --model <slug> --json` accepts repeated `--option id=value`, e.g. `reasoningEffort=high` for Codex or `effort=high` for Claude. Inspect the selected provider's options. Check the returned thread and observed settings.

Inside a T3 thread, use the installed orchestration guidance. Eligible same-provider work can use a native subagent. Cross-provider, background, separate-checkout or specially configured work uses `delegate_task`. Call `orchestrator_capabilities` before the first delegate and follow its `next`. For CLI threads, `--wait` on start/send exits 1 on failure and 2 on pending input. Inspect the request and its supported answer channel.

## AgentsRoom

Installed MCP schema 1.302.0. `agents_spawn` creates a worker with its brief; each call requires the person's confirmation. An existing teammate takes `agents_send` and local parallel work can use the host's native facility. A decline is final.

Use the spawn's `provider`, `model`, `reasoningEffort` and `accountProfileId` when authorized. Omit `machine` for local; `useWorktree` requires `worktreeBranch`. Follow local owned runs with `agents_spawned_list`, `agents_spawned_get` and `agents_spawned_wait`. Remote runs use the remote machine's agent list. Surface a held reason, route human input to the person and verify the report before `agents_close`.

## Any other orchestrator

For an orchestrator with no section above (a tmux wrapper, an IDE's agent panel), read its installed help before the first mutation and establish these primitives:

| Primitive | Establish from the help |
|---|---|
| Own pane | Which variable or command names your pane and your tab, so you can leave them alone. |
| New tab | How to open a tab in a given folder, and what it returns as the handle of its first pane. |
| Split | How to cut a pane, in which directions, and whether it halves or takes a size. |
| Measure | How to read a pane's columns and rows. In a plain shell, `stty size` prints rows, then columns. |
| Even out | Whether a size, ratio or resize command exists. |
| Send and read | How to type into a pane and read its screen. |
| Close | How to close a pane and a tab you created. |

- If splits only halve, use the cut orders above. If a size can be set, give every pane of a row the same share and measure.
- If it has tabs but no panes, give each agent its own tab.
- If it has no tabs, use its closest separate container (a window or a workspace), so that your own view stays whole.
- If it cannot open a tab or cut a pane from its CLI or API, ask the person to open the agents' tab and give you its handles, or use fewer agents through your host's subagents. Never split your own tab as a fallback.
- Tell the person which mapping you used, with the orchestrator's version.

## Check before launching

1. Measure each visible pane in the shown tab. If the person is viewing another space, defer the measurement and report that fact.
2. Inside each row, every pane must have the same columns, give or take one for the divider.
3. Every row must have the same rows, give or take one.
4. If a check fails, even the row out where the orchestrator can size panes; otherwise close the panes you created in that tab and rebuild with the cut order above.
5. Your own tab still holds one pane: yours.
