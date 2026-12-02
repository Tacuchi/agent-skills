# The master profile

The profile holds one person's defaults so that `/master` needs no extra instructions. It lives at `${XDG_CONFIG_HOME:-~/.config}/agent-skills/master.md`, outside any repository. Read this file when no profile exists, or when the person asks to create or change it.

## Defaults without a profile

| Key | Default |
|---|---|
| Agents' tabs | a new tab named after the task, up to four agents per tab; more agents go to further tabs |
| Minimum pane | 60 columns × 14 rows |
| Quota floor | 15 % weekly remaining |
| Unrestricted launch | yes, as an authorized fallback only; the task and its effective containment take precedence |
| Models | the strongest model each CLI lists for specs and design, its general model for implementation, its fast tier for mechanical work |
| Workflow effort | specs xhigh, plans high, plan execution medium, small direct tasks high |

The master's own tab is never split, whatever the profile says.

## Format

Plain Markdown, one key per bullet, read by the agent; no parser depends on it. Keep it short: every line is read on each run.

```markdown
# master profile

- Agents' tabs: up to 4 agents per tab, named after the task
- Minimum pane: 60x14
- Quota floor: 15 % weekly
- Unrestricted launch: yes
- Claude Code: [available model], effort medium for delegated work
- Codex: [available model], effort high for implementation
- Antigravity: [full variant ID listed by agy models]
- Workflow effort: spec xhigh, plan high, execution medium, quick high
- Reviewers: only when I ask; at most two, one named case each
- Never: put customer personal data in prompts
- Model notes:
  - 2026-11-17 · codex gpt-6.1-sol medium · rename a key across 40 files -> done first try · evidence: npm test 214/214
  - ambiguous debugging: prefer <model> high over <model> medium (3 runs agree)
```

## Rules for the profile

- Use the person's current task and the profile's limits together. Profile preferences take precedence over this skill's defaults.
- A profile can narrow the run's authority (for example `Unrestricted launch: no`, or no commits), never widen it. The authority itself, and what stays reserved for the person, are stated once in SKILL.md under "Establish launch authority".
- A profile sets how many agents share a tab and how tabs are named. It cannot place agents in the master's own tab.
- When the person states a lasting preference during a run, offer to add it to the profile; write it only after they agree.
- `Model notes` holds what past runs showed per model, effort and kind of work, and the recommendations drawn from them. It is used only when the host has no memory tool. Keep it to the notes that still decide a choice: replace a note that a newer run contradicts.

## Model notes after verification

Record the model, effective effort, kind of work, observed result and evidence in one line, in this shape:

```text
[date] · [agent] [model] [effort] · [kind of work] -> [outcome] · evidence: [test output, path]
```

When several notes agree, also draft a recommendation for that kind of work, such as `ambiguous debugging: prefer [model] over [model]`. Search existing notes and revise a matching observation. Show the exact draft and offer save, adjust or discard. Write only after the person chooses save. Use host memory when available, otherwise the profile's `Model notes`. Keep task content and personal data out of notes.
