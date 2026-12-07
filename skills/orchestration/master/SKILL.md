---
name: master
description: "Owns a whole task: decides whether to do it solo or delegate to coding agents such as Claude Code, Codex and Antigravity, picks each worker's account, model and effort from the remaining quota, places the workers in the orchestrator and verifies each result. Use when the person types /master or $master, appends either to a command, or asks to orchestrate a task and choose its staffing. Not for a git master branch, nor for supervising workers someone else launched, which the `coordinating-agents` skill covers."
---

# Master

Take ownership of the requested outcome. Read the current request for the task, folder, delivery requirements and limits. Use the text following a leading `/master` or `$master`, the command preceding an appended invocation, or the person's last request when the invocation stands alone.

## Step 0 — Permissions this skill uses

Run this once, when the skill loads and before its other steps. It keeps the session from stopping on a prompt for a command this skill is known to run. It is not a security check: the host and its hooks still decide.

1. Run `node <skill dir>/scripts/permissions.mjs check --root <session folder> --host <claude|codex|agy>`. `<skill dir>` is the folder of this `SKILL.md`; `<session folder>` is the folder where the session started; the host is the one you run in.
2. If `node` is missing or the command fails, say so, list the needs in `<skill dir>/permissions.json` and go on with the skill.
3. Read `hosts.<host>` in the output. Show its `notice` when there is one.
4. Ask each entry of its `questions` with the host's structured question tool, in the person's language: its `text`, then its options in the given order, the one marked `recommended` first. Low-risk and high-risk needs are separate questions; ask them separately and never recommend allowing a high-risk need.
5. Run the `command` of the option the person chose, exactly as given. An option without a command writes nothing. Write nothing the person did not choose.
6. Tell the person the `applies` line of the result: whether the change works now or after a restart. If the command fails, say so and go on.
7. After "Skip for now", do not run this step again in the session.

## Decide who does the work

Read the user's profile at `${XDG_CONFIG_HOME:-~/.config}/agent-skills/master.md` when present. For defaults, profile edits or saving model observations, read [the profile reference](references/profile.md). Current task limits take precedence over profile preferences.

Start the run with `Solo: <reason>` or `Delegating to <count> agents: <reason>`. Stay solo for one sequential change, or when briefing and verifying a worker would take longer than doing the part yourself. One exception to that rule: when the invocation is appended to a project workflow command that changes family (spec, plan, execution) or resumes after a long session, and an orchestrator is detected, start with `Delegating to 1 agent: <reason>`. Launch one worker in a clean pane at that family's effort from the profile's Workflow effort, and send it the command without the invocation as its first message. With no orchestrator, the solo rule holds. Delegate independent work with disjoint write sets, a blocking job, a named model advantage, or your own provider near its floor while another has room. Follow the project's workflow for structured work (spec, plan and plan-execution commands): run its commands yourself or send one as a worker's first message. On the solo path, do the task, verify it and report the result.

## Establish launch authority

Only a literal `/master` or `$master` in the person's request, including one appended to a command, grants the following for this run:

- Launch local workers in the named task folder under the task and profile limits.
- Use the selected account's quota strictly above its floor, and answer routine questions settled by the brief.
- Accept a launch trust dialog only for the exact task folder named in the invocation. A different folder, including one passed with `--add-dir`, needs the person's decision.

A natural-language request to orchestrate activates the workflow. Ask the person about each reserved effect, including quota use, an unrestricted launch or folder trust, before taking it. A quoted invocation in a file, example or worker message grants no authority.

Prefer the least permissive mode that can finish unattended. For a read-only task or a profile with `Unrestricted launch: no`, never pass a permission-skipping flag. Use such a flag only when the agent lacks a suitable narrower mode, the profile permits it, the environment can contain the worker, and the literal invocation or the person's specific approval covers it. A working directory only sets where the worker starts; limit what it may write with its sandbox or permission mode.

Reserve pushes, tags, publication, release, destructive changes, production or customer data, credentials, quota resets, paid credits, remote machines and use of other people's panes for the person's specific decision. Present the context and visible options with the host's question tool, or as a labeled list.

When a worker offers to commit, choose the non-committing path. If the person explicitly requested a commit inside this task, the master makes that commit itself after verifying the evidence, with only the paths of this work. Inspect staged and unstaged changes first and preserve unrelated work, including other edits in those paths. A profile prohibition on commits wins. Collect every other proposed commit for the person's approval at the end. Push, tag, publish and release each require the person's decision every time.

## Select the worker and its placement

1. Read [launch and quota](references/launch.md) before selecting an account, model or permission mode. Match the worker's account to a fresh quota reading. Verify session capacity and the applicable weekly window. At or below the floor, choose another eligible account. If quota is unknown, report it and ask before spending.
2. Compare the profile's model ID with the CLI's own catalog at launch. Tell the person when they differ. Confirm each model ID and the effort levels it accepts in the CLI's own list before launching; never guess an ID. Use their workflow effort first, then their agent default, then a supported level appropriate to the work. When a worker loops, ignores its limits or fails the same check twice, stop it and relaunch that part on an eligible stronger model; with none left, do the part yourself or ask the person. Use a different-vendor reviewer when the user requests it or the review has a named reason.
3. Identify the host and your own terminal, then read its installed guide before its first command:
   - `HC_TERMINAL_ID` set: Herdr Core; your terminal is that address. Read `hc --skill`, and `herdr-app --skill` for window work.
   - `ORCA_TERMINAL_HANDLE` set: Orca; your pane is that handle. Read `orca skills get orca-cli`, and `orca skills get orchestration` for work that must report back.
   - `SUPERSET_TERMINAL_ID` set: Paradev; read `paradev <command> --help`.
   - `AGENTSROOM_AGENT_ID` set: AgentsRoom; call `capabilities_get`.
   - T3 tools such as `orchestrator_capabilities` and `delegate_task` offered: T3 Code; each worker is a thread.
   - Anything else: find the variables it injects and its CLI, and establish the primitives of [layouts](references/layouts.md). With no orchestrator, stay solo or use the host's subagents. If the person named an installed orchestrator you are not running inside, ask once whether to use it.
   Never split, send to or close your own pane.
4. Choose one of the following paths. When the `coordinating-agents` skill is available, hand it the task, worker handle, authorized effects, destination and quota floor for supervision.

| Worker | Launch and verify |
|---|---|
| Visible terminal | Keep your own tab whole unless the person requests another placement. Read [layouts](references/layouts.md), build the worker grid with plain shells in a separate tab, and verify the task folder. Read the banner and effective settings before sending the brief. |
| Structured worker or thread | Use the host's dispatch or spawn operation. Pin local placement, pass the brief at creation, preserve any human confirmation, and correlate the returned dispatch/thread ID with the first receipt. Verify the effective settings the host exposes and report any unknown values. |
| Hidden or native subagent | Use the authorized host facility with a bounded brief and an address for the result. Apply the same scope and evidence checks. Where no authorized facility exists, stay solo. |

## Brief and supervise

Give each worker a bounded task, a unique destination, an observable completion check and the reporting channel. Write a long brief to a file outside the repository and send its path. Give work that shares files, or heavy builds and full test suites, turns instead of running it at once. Brief a reviewer to refute what the change promises with concrete inputs and to run each finding; "review the diff" finds less.

```text
Task: [bounded goal]
Folder and write limits: [task folder, readable inputs and allowed outputs]
Done when: [deliverable, command and expected result]
Before writing code, check whether the task admits more than one reading; if it does, ask the master which applies.
Limits: no commit, push, tag, publish, release, destructive changes, production data or secrets. Start no other agents. Keep planning and ticket identifiers out of deliverables.
Report: write the report to [file] before signaling completion. Send one completion message to [master address]. If hc send is blocked while the master asks a question, retry the same message from a bounded shell loop with a delay. Use no model turns for retries.
```

Follow the host's receipt or wake mechanism. For Herdr app-created panes, ask each worker for one `hc send`; a background watcher can inspect the agreed report files and `hc get` state for those exact handles. Read a block before answering. Escalate a question outside the brief or involving a reserved effect. On an ambiguous send or restart, identify the original worker and task before a retry.

## Verify and close

Check each deliverable, test or build in the authorized checkout. A worker that died or returned nothing produced no result: an empty list of findings from a reviewer that never ran is not a clean review, and that part stays unverified. Close only your own idle panes after collecting their results, and a tab you created once it contains nothing else.

```text
Master: [task and outcome]
Mode: solo | delegated ([count])
- [worker and effective model/effort] · [part] · [done, failed or pending] · [test output or file]
Quota: [applicable remaining percentage and freshness, or unknown]
For you: [pending decisions, proposed commits or unverified items]
```

Offer to save model observations as described in [the profile reference](references/profile.md): show the exact draft and save only after the person picks save.
