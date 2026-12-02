---
name: coordinating-agents
description: "Supervises coding agents in an external orchestrator and verifies the result of each assigned task. Use when the person asks to dispatch, monitor, coordinate, answer or recover identified workers in terminals, panes, worktrees or threads, including Herdr, Orca, Paradev, T3 Code, AgentsRoom, teamctl and Dorothy. It follows task receipts, questions and restarts across a supervised run. Not for choosing how to staff a whole task or operating the host's native subagents."
---

# Coordinating agents

Identify the task and the authorized worker before acting. The `master` skill can decide how to staff a whole task when available. This skill independently handles a dispatch or an existing assignment. If the interface is unavailable, report the missing access and which part remains unverified.

## Step 0 — Permissions this skill uses

Run this once, when the skill loads and before its other steps. It keeps the session from stopping on a prompt for a command this skill is known to run. It is not a security check: the host and its hooks still decide.

1. Run `node <skill dir>/scripts/permissions.mjs check --root <session folder> --host <claude|codex|agy>`. `<skill dir>` is the folder of this `SKILL.md`; `<session folder>` is the folder where the session started; the host is the one you run in.
2. If `node` is missing or the command fails, say so, list the needs in `<skill dir>/permissions.json` and go on with the skill.
3. Read `hosts.<host>` in the output. Show its `notice` when there is one.
4. Ask each entry of its `questions` with the host's structured question tool, in the person's language: its `text`, then its options in the given order, the one marked `recommended` first. Low-risk and high-risk needs are separate questions; ask them separately and never recommend allowing a high-risk need.
5. Run the `command` of the option the person chose, exactly as given. An option without a command writes nothing. Write nothing the person did not choose.
6. Tell the person the `applies` line of the result: whether the change works now or after a restart. If the command fails, say so and go on.
7. After "Skip for now", do not run this step again in the session.

## Identify the adapter and target

Use the installed version's guide or tool schema. Confirm the host from the user's request, an injected handle or the executable's provenance. Match the worker to the expected task and checkout. Never split, send to, resize or close your own pane or a pane outside the assignment.

| When the worker runs in | Read before dispatching or recovering it |
|---|---|
| Herdr Core or the separate Herdr TUI | [Herdr](references/herdr.md) |
| Orca terminal, supervised worker or chat | [Orca](references/orca.md) |
| Paradev, formerly Superset | [Paradev](references/paradev.md) |
| T3 Code thread | [T3 Code](references/t3code.md) |
| AgentsRoom | [AgentsRoom](references/agentsroom.md) |
| A declared teamctl team | [teamctl](references/teamctl.md) |
| Dorothy MCP | [Dorothy](references/dorothy.md) |

For another orchestrator, establish how it identifies the destination, delivers a task, shows effective settings, distinguishes waiting from failure, handles dialogs, and recovers the same assignment. Confirm the product URL when a name is shared by multiple projects. Historical geometry and input behavior apply to their measured build. When the installed help differs from a reference, the help wins; when a live observation differs from the help, the observation wins: record the platform and version. If authorized observation is impossible, ask the person for the specific missing evidence. For worked traces of the decisions below (blocked request, uncertain send, restart, model change), read [examples](references/examples.md).

## Carry the person's scope into the assignment

Record the goal, folder, permitted writes, account, quota floor if applicable, worker and reporting destination. Use the scope already given. Assign disjoint writes, or order changes to a shared file. Worktrees still share the clone's stash. Keep sensitive data, private transcripts and unrelated output out of briefs and reports.

Only a specific authorization covers a reserved effect. A published command explicitly invoked by the person may already supply it for this run. Carry its exact limits forward. For example, a literal master invocation can cover local launches, quota above the agreed floor and routine answers. Its task and profile can narrow that authority. A natural-language request to orchestrate has no automatic grant. A request to observe workers covers inspection of those workers.

Return permission requests, quota spending, commits, publication, irreversible changes, remote placement or wider access to the person unless the exact effect is already covered. Show the question, its context and all alternatives, identifying the worker's recommendation as its opinion, never as the person's choice. Use the host's structured question tool when available. Wait for the person's answer to that request: do not choose or press keys for them, do not infer it from earlier instructions, and do not hand the decision to the blocked worker. Without an answer, keep the block. An answer to one request does not carry over to another that looks alike. Keep workers on the non-committing path. If the person explicitly requested a commit inside the task, the master makes it itself after verifying the evidence, with only the paths of this work, unless the profile forbids commits. Collect every other proposed commit for approval at the end. Push, tag, publish and release each require the person's decision every time.

Answer a routine question only if the person delegated such answers and the brief settles it. Relay the authorized choice through the dialog's own channel and verify receipt. Keep a multi-step answer pending until the review screen shows the choices the person made. If the host reserves the interaction for a human, or blocks sending keys or replies to another agent's dialog, do not look for another way: summarize the question and its options and direct the person to the worker's interface. Keep a record of the answers given for the next summary.

## Dispatch once and establish receipt

1. Bind the task to a stable identifier and destination. For an already running worker, read the current assignment and output before sending anything. A familiar name can resolve to a different process after restart.
2. Create workers only for an agreed assignment. For visible panes, use a separate agents' tab unless the person specifies another placement. Build a visible grid in two passes, plain shells first and agents second, with the adapter's cut order; keep rows even and measure each pane while its tab is shown. After starting several agents, list the panes and check the count per agent type. A thread, hidden worker or app-created tab needs no grid. When coordinating an existing worker, leave its layout alone.
3. Choose the least permissive mode that fits the task. Before spending quota, identify the worker's actual account and check its current applicable resources. A provider-wide maximum or stale reading cannot establish the account has room. Get the person's decision on an unknown or out-of-scope spend.
4. For interactive Claude Code, Codex or Antigravity, read [agent types](references/agent-types.md). Confirm the effective model, effort, permission mode and task folder on the screen or launch record. Report unavailable fields. Recheck after a mode switch. For dispatch APIs that start work immediately, resolve the requested settings before creation, then inspect the receipt.
5. Send the goal, write limits, expected validation, reporting channel and stop conditions. Ask the worker to raise its route, split and save decisions as questions: told not to ask, it answers them unreviewed. Look for a receipt or output specific to this task. A timed-out split may already have created a pane. List the layout before retrying it; a list taken right after a close may still show the closed pane, so list again before concluding. An accepted send with the previous task still displayed is an uncertain delivery. Use a durable request ID or inspect the original handle before retrying.

## Decide from the worker's state

Read the adapter's state mapping. Prefer its wake or delivery mechanism. With several independent workers, handle results as they arrive. A wait scoped to a terminal can return for earlier work. A regular expression can match the echoed prompt. Read the timeout field and corroborate the signal.

| State | Action |
|---|---|
| `working` | Follow the worker's wake or wait mechanism. Preserve the outstanding assignment. |
| `blocked` | Read the question. Resolve a delegated routine decision from the brief, or present the reserved choice to the person and wait. Confirm the resulting state. |
| `idle` | Read the last turn for a question, error or result. Check that the turn belongs to this task. |
| `done` | Verify the specific deliverable and its tests in the authorized checkout, including when the worker reported success. |
| `unknown` | Inspect identity, receipt and liveness. Keep the outcome unverified while those signals are uncertain. |

## Recover and report

After a disconnect, capture the latest durable task or dispatch record. Match the worker's handle, checkout and last received instruction before sending a continuation. If the handle changed, address only the verified current instance. If a prior answer might have arrived, read the state before repeating it. Keep a pending human decision tied to the original request. A dialog that needs keys a text-only send cannot deliver (Esc, Shift+Tab, arrows) goes to the person in the orchestrator's interface. Closing a pane to relaunch its agent ends the process there: agree on the handle with the person first.

Check the artifact, test result or requested observation against the success condition. A reviewer that never ran contributes no findings and leaves the review pending. Report each worker's result, evidence, unverified fields and outstanding decisions. Close only worker panes you created, once their output is collected and the shell is idle.
