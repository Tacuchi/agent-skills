# Agent-type notes

Checked on 2026-12-02 against Claude Code 2.1.334, Codex 0.172.0 and Antigravity CLI 1.5.22 using their installed help, Codex feature listing and the Antigravity model listing. Confirm the actual account and available settings before spending quota.

## Codex

- In Herdr Core, include `--no-daemon` on direct and template launches. `hc --skill` requires this for the worker's commands to execute inside hc.
- Use `-m <id>` and `-c model_reasoning_effort=<level>`. `-p <name>` layers `$CODEX_HOME/<name>.config.toml` over the base user config. `codex debug models --bundled` shows bundled slugs and supported reasoning levels without refreshing.
- Use the task's sandbox, such as `--sandbox read-only`. The bypass flag removes both approvals and sandboxing. A read-only task or profile forbidding bypass precludes it.
- In its default mode Codex has no option dialog: it asks in plain text, so treat that text as the question. In the inspected build, `codex features list` reports `default_mode_request_user_input` under development and off; `codex --enable <feature>` turns a feature on, so launch with it only once the person agrees. A host can override it.
- Its dialog offers "None of the above" plus a free note, and it often marks one option "(Recommended)" unasked: that mark is the agent's opinion. The upstream [Plan preset](https://github.com/openai/codex/blob/main/codex-rs/models-manager/src/collaboration_mode_presets.rs) selects medium effort; recheck after mode switches.

## Claude Code

- Its option dialog works in every mode and offers "Other" for a free answer.
- `--model` and `--effort` select session values. Help lists alias examples, plus low, medium, high, xhigh and max. Check which levels the selected model accepts.
- Prefer `--permission-mode auto` when it fits. Pass `--add-dir` only for an authorized additional write destination. In 2.1.334 another repository opened its own trust dialog defaulting to exit. Reading authorized files outside the working folder alone does not require that flag.
- A typed `/model` or `/effort` value or Enter in a picker can persist a default. The picker key `s` makes a session-only selection. Verify the actual model and effort after a switch. [Model configuration](https://code.claude.com/docs/en/model-config)

## Antigravity CLI

- Read `agy models` at launch. Some variant IDs encode effort, including xhigh. Use the exact listed ID. `--effort` accepts low, medium, high, xhigh and max where the model supports them.
- `--mode` selects accept-edits, auto or plan. `--sandbox` enables terminal restrictions. Choose compatible limits; permission-skipping is wider access.
- First launch in a folder can present the agent's own trust dialog. Check the actual path, visible options and run authority. Read the screen for subsequent questions.

## Any agent

- Read a dialog with several tabs in full before taking it to the person: walk through it without choosing and read the screen again after each key, because the refresh can arrive late. Relay authorized choices only when the review screen shows every answer.
