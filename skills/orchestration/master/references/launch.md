# Choose a worker account, model and launch mode

## Check the account before spending

OpenUsage 0.8.0 prints the last fetch as `openusage.limits.v2`. Run `openusage` locally or pass the selected account ID. A provider kind can match several accounts. The app refreshes the data; the old `--force` option does nothing. Check the installed `openusage --help` and the [resource schema](https://github.com/robinebers/openusage/blob/main/docs/cli.md).

1. Match the worker's login/profile to one account in `providers`. Check `stale`, `fetchedAt` and expiry. Report unknown if the match is ambiguous, data is stale, the applicable resource is missing, or the CLI exits 4.
2. For consumption, check `kind`, `unit` and `remaining`. Use a percentage floor only with percent units. Check the session can cover the work and the applicable weekly percentage is **strictly above** the floor (default 15%). Exactly 15% is ineligible at that floor. Consider the master's own usage too.
3. For balances, read `available`. A balance or redeemable reset does not grant permission to spend it. Ask before using credits or a reset. Report only the needed figure and freshness; omit account IDs.

| Worker | Applicable resource keys, when the account provides them |
|---|---|
| Claude Code | `session`, `weekly`, and model windows such as `sonnet` or `fable`. |
| Codex | `session`, `weekly`; Spark can also have `spark` and `sparkWeekly`. |
| Antigravity | Gemini uses `geminiSession` and `geminiWeekly`, with optional `argonWeekly`. Other models use `nonGeminiSession` and `nonGeminiWeekly`. |
| OpenRouter | `balance` and `keyLimit`. Consult the account's units and the person's budget. |

## Resolve model and effort

Use the installed CLI's catalog or model picker for the account. Check the requested model before launching, then compare the banner or launch record with the request. If a profile ID has disappeared, tell the person and resolve an allowed alternative before spending. A bundled catalog lists candidates; an authenticated session establishes availability.

Use a fast tier for mechanical work, a general model for an agreed implementation, and more reasoning for ambiguous work when justified. The user's role and effort preferences win. Read the model notes before choosing (host memory, or the profile's `Model notes`): the profile wins over them, they win over benchmark data, and the newer note wins when two disagree. Use them for ties, then task-specific evaluations and remaining quota. After two failures, identify the failing check and try an eligible stronger model or reassess the assignment. A cross-vendor review needs a specified review purpose or a user preference.

- The [public model catalog](https://models.dev/api.json) can corroborate base IDs and performance settings. Some entries lack `reasoning_options`. A listed API ID does not establish access to a CLI variant. Use normal host permissions for a lookup.
- [Artificial Analysis](https://artificialanalysis.ai/data-api/docs) supplies independent evaluations. Check current entitlement and attribution before using them. As checked on 2026-12-02, the free fixed 24-hour window allowed 200 signed-in MCP calls or 100 key-based requests.

## Launch interactive terminal workers

Checked against Claude Code 2.1.334, Codex 0.172.0, Antigravity CLI 1.5.22 and `hc --skill` 0.1.23 on 2026-12-02. Read the installed help for the actual worker. Use the task's narrower mode even when a literal invocation authorizes more.

| CLI | Task-limited mode | Model and effort |
|---|---|---|
| Claude Code | Prefer `--permission-mode auto` when appropriate. For read-only work, restrict the effective tool/filesystem scope to the task. Add `--add-dir <report-folder>` only for an authorized additional write destination. | `--model <id-or-alias> --effort <level>`. Help gives alias examples and low, medium, high, xhigh and max. Confirm what the chosen model and account support. |
| Codex | Use `--sandbox read-only` or `--sandbox workspace-write` as appropriate; `--ask-for-approval never` returns a denied operation to the worker without an interactive approval. **In Herdr Core add `--no-daemon`, including in templates**, so commands execute inside hc. | `-m <id> -c model_reasoning_effort=<level>`; `-p <name>` layers `$CODEX_HOME/<name>.config.toml`. `codex debug models --bundled` displays slugs and supported reasoning levels without refreshing. |
| Antigravity | Check the installed `--mode accept-edits\|auto\|plan` choices and `--sandbox`; use a scope compatible with the task. Antigravity displays its own trust dialog on first launch in a folder. | `agy models` lists exact variant IDs, including variants ending in xhigh. Pass the listed ID to `--model`. Use its encoded effort, or `--effort <level>` when the selected model supports a separate setting. |

Reserve Claude/Antigravity's `--dangerously-skip-permissions` and Codex's `--dangerously-bypass-approvals-and-sandbox` for the explicitly authorized fallback described in the skill. Codex's bypass removes its sandbox too. Reject the fallback on read-only tasks, with `Unrestricted launch: no`, or when effective containment is missing.

A folder-trust dialog is scoped to the exact folder shown. A literal invocation covers only its named task folder. Claude Code 2.1.334 opened a separate trust dialog, defaulting to exit, when another repo was passed with `--add-dir`. Ask about that folder. Reading authorized files outside the working folder alone does not require `--add-dir`.

Prefer launch flags for reproducibility. In Claude Code's model and effort pickers, `s` applies a choice to this session only; Enter or a typed value can save a default. [Claude model configuration](https://code.claude.com/docs/en/model-config)

In its default mode Codex asks questions as plain text, without an option dialog: treat that text as the question. Claude Code and Antigravity show option dialogs.

For a structured worker, use the host's fields and its human confirmation flow. Some workers start the task on creation. Verify the effective record when available. For another CLI, consult its own help before translating any flag.
