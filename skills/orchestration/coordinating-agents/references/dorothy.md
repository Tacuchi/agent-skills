# Dorothy adapter

Dorothy is a desktop app that runs one terminal per agent and exposes an MCP server (`mcp-orchestrator`) with tools to drive them. Checked against the [released 1.2.10 MCP handlers](https://github.com/Charlie85270/Dorothy/blob/1.2.10/mcp-orchestrator/src/tools/agents.ts) on 2026-12-02. List the server's tools and their parameter schemas before acting; the installed schema wins over this file.

## Detect

- The `mcp-orchestrator` tools are available in the host (for example `list_agents`).
- If they are not, explain the precondition and stop.

## Primitives

| Primitive | Dorothy mechanism |
|---|---|
| Locate | `list_agents`, `get_agent(id)`. |
| Start | `create_agent(projectPath, name, skipPermissions, ...)`, then `start_agent(id, prompt, model?)` only if its skipped-permissions start is authorized. |
| Verify | `get_agent(id)` for state and `get_agent_output(id)` for the last captured clean response. Verify effective settings from the actual terminal or report them unknown. |
| Send | `send_message(id, message)` types into the agent's terminal. |
| Wait | `wait_for_agent(id, timeoutSeconds?)`. |
| Read | `get_agent_output(id)`. Hook capture may be unavailable. |
| Answer | `send_message(id, <the authorized option>)`. |
| Isolate | One terminal per agent; worktree support is claimed but not verified, so assume a shared checkout. |
| Relocate | Agent records persist across app restarts; conversation resume is not verified. |

State mapping: Dorothy parses states from output patterns, so treat them as heuristics.

- `running` → `working`.
- `waiting` → `blocked`.
- `idle` → `idle`.
- `completed` → `done`.
- `error` → `done` with a failure: read the output.
- Any other value, or a `wait_for_agent` timeout → `unknown`.

## Traps

- **Fresh start.** Creation accepts `skipPermissions: false`, but the released `start_agent` handler explicitly requests `skipPermissions: true` on startup. Use that path only with explicit authorization for skipped permissions. Otherwise use a separately verified permission-preserving launch path or leave startup to the person.
- **Sending can relaunch.** On idle, completed or errored agents, `send_message` starts work with skipped permissions. Inspect state first and apply the same launch rule. The wait tool long-polls the server.
- **Model and effort.** `start_agent` takes only a model name and no effort; confirm the model in a launch record or the actual terminal.
- **Answers are text.** A `waiting` agent is answered by typing text into its terminal: send only the option the person wrote, then read the output to confirm receipt.
- **Delegation.** Tasks routed through Dorothy's "Super Agent" or its kanban (`assign_task`, `mark_task_done`) still need the checks in this skill: a task marked done is not a verified deliverable.
