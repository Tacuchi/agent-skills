# Orca adapter

Checked against the installed Orca 1.4.285 command help and both version-matched guides on 2026-12-02. Use the executable selected by the installed discovery stub. Outside Orca on Linux, use the IDE's `orca-ide` executable. Bare `orca` may be the screen reader. If the selected CLI fails, report its error before taking action. Commands below assume the executable is `orca`.

## Supervised workers and chats

Read `orca skills get orchestration`. Match the worker to its Task and Dispatch. A chat worker may have no terminal. Keep structured messages, reads and recovery on this interface.

| Intent | Current operation |
|---|---|
| Start locally | `orca orchestration worker-start --environment local --spec "<brief>" --worktree current --agent <agent>`. A spec can create or bind a Run. Pin `--environment local` on associated Run, Task and list commands too. An environment variable or pairing code can otherwise select another machine. |
| Choose settings | Supply `--model` only for a model named by the user. `--effort` requires `--model` and a supported agent type. Check requested versus effective settings in the launch receipt. |
| Inspect and follow | Use the receipt's `next` and end the turn when Orca will wake the coordinator. Read output with `orca orchestration worker-read --dispatch <id>`. A consuming check handles its batch. Read every message, even if a `--types` filter woke a wait. Only older hosts need a separate `--ack`. |
| Send or answer | Address the dispatch with `orca orchestration send --to dispatch:<id> --subject "<topic>" --body "<message>"`. Reply to a question with `orca orchestration reply --id <message-id> --body "<answer>"`. Use the host's file option for multiline content. Follow the gate's human authorization. |
| Recover | A finished dispatch can receive a follow-up. For the same failed task, inspect the failure and resolve its cause, then use the guide's `--task <task-id> --retry-of <dispatch-id>` procedure and repeat the intended placement. Inspect `worker-show` on uncertain liveness. Keep a lost reply's request ID and follow its instructions. |

Map a live turn to `working`, a question or gate to `blocked`, and a verified worker_done message to `done` with its reported outcome. An empty check, timeout or unverifiable liveness is `unknown`. Polling or consuming the worker's mail in a watcher can hide its wakeup. Use `send` for steering. On an uncertain or lost worker, use the version-matched recovery guide before considering another launch.

## Interactive terminals

Read `orca skills get orca-cli`. `ORCA_TERMINAL_HANDLE`, `ORCA_TAB_ID` and `ORCA_WORKTREE_ID` identify the current pane, tab and worktree. Leave the coordinator's tab whole. Use explicit local placement for local operations.

- Locate workspaces with `orca project list` and `orca worktree list`. For terminal topology use `orca terminal list --worktree <selector> --include-visual-layouts --json`. Registering a folder with `project setup-existing-folder` changes durable state: ask the person first.
- Use `orca terminal create --worktree <selector> --title <task> --json` for a separate tab. It normally leaves focus in place and can return a background handle if the window cannot adopt the terminal. Check the receipt. `--focus` requests a switch.
- In a grid, create plain shells and start their agents second. `terminal split --terminal <handle> --direction vertical --json` cuts left/right and `horizontal` cuts top/bottom. Historically create returned `result.terminal.handle` and split returned `result.split.handle`; inspect each receipt. On split timeout use the reported `--retry-split <leafId>`.
- Each split halves an existing pane. For three, split down then divide the upper row; for four, split each column down. Measure `stty size` only in a visible plain shell. Hidden-tab and older Windows timing/geometry observations belong to the build where measured. Preserve the person's view and mark deferred measurements.
- To launch directly in an existing workspace use `orca agent launch --agent <id> --worktree <selector> --prompt "<brief>" --surface terminal --json` or select `chat`. This starts work immediately. Inspect settings and actual surface in the receipt. On a lost reply use the specified `--retry-launch <operationId>`.
- `orca terminal send --terminal <handle> --text "<task>" --enter --wait-submit <seconds>` distinguishes `input_accepted` from `turn_started`. After an ambiguous transport error repeat the exact request with its `--retry-request <id>`. A quiet terminal supplies no evidence to justify a new send.
- `orca terminal wait --terminal <handle> --for tui-idle --timeout-ms 90000` returns `wait.satisfied`. Read `orca terminal read --terminal <handle> --screen --json` for a dialog or banner. Check `result.terminal.source`: a stream fallback cannot verify rendered choices. The default stream and cursor are for output history.
- Text without `--enter` can carry raw control bytes. `--interrupt` is a separate input mode. Verify the on-screen dialog and the person's actual choice before any keys. A TUI ready for input is `idle` and can still show a question.
- Relocate a restarted terminal by re-listing and checking its task. Address one verified handle. `terminal close --terminal <handle> --tab` closes the entire tab, so confirm ownership, collected results and idle shells first.

Upstream publishes the [terminal guide](https://github.com/stablyai/orca/blob/main/skill-guides/orca-cli.md) and [supervised guide](https://github.com/stablyai/orca/blob/main/skill-guides/orchestration.md). The installed guides match the local executable.
