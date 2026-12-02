---
name: authoring-skills
description: "Writes and reviews agent SKILL.md files: the description as a trigger, a lean body, references one hop away, and trigger and behavior tests on the weakest target model. Use when writing a skill, editing its frontmatter or description, or when the user says 'write a skill', 'this skill isn't triggering', 'the agent ignores my skill' or 'improve this skill'. Not for scoring a finished skill against a rubric, nor for scaffolding a developer tool that is not a skill."
---

# Authoring skills

A skill loads in two stages: its **description** decides whether it fires; its **body** runs once it does. Write for both — and for the weakest model you will ship to (a strong model masks weak triggers and under-specified steps).

## The description is a trigger, not documentation

Only `name` + `description` (~100 tokens) is preloaded to route among many skills.

- **Third person, present tense** — "Extracts…", "Enforces…"; a leading "Use when…" clause is also fine. Never first/second person ("I can help…", "You can use…"); inconsistent point-of-view hurts discovery.
- **What + when** — state the capability, then a **"Use when…"** clause naming the contexts and the **literal keywords the user types** (verbs, file extensions, product terms), not generic paraphrases. Models tend to under-trigger: name the contexts and words users actually type, even when they do not name the task.
- **The what is one clause, never the procedure** — an agent that reads a summary of the steps in the description follows it instead of loading the body.
- **This repository's rule between two public conventions** — one convention keeps only triggers in the description, another makes it pushy so it fires more. Here: one clause of capability, then "Use when…" with literal keywords, then one negative-scope clause; no step lists, no shouting.
- **Front-load** the primary use case in the first sentence — listings truncate the tail under budget pressure.
- **Concrete, not vague** — never "helps with X" / "handles Y"; name the artifact and the action.
- **Draw the seam** — add a negative-scope clause against adjacent skills ("…not for Vue" / "not for scoring a finished skill"). This is the main lever against over-triggering and collisions. Negative scope belongs *here*, in the description — the opposite of the affirmative rule for action steps below.
- **One job** — statable in ~10 words. If the description needs several "or" clauses to cover its cases, split the skill.
- **Stay inside the standard's limits** — `name` ≤ 64 characters and equal to the folder name; `description` ≤ 1024 characters, because a tolerant client truncates the tail, where the pointers to sibling skills usually sit; a version goes in `metadata.version`, not in a top-level field.
- **Name charset** — lowercase letters, digits and single hyphens; no leading, trailing or doubled hyphen; never the words `anthropic` or `claude`.
- **No angle brackets or XML in the description** — Claude Code shows `<repo>` as `&lt;repo&gt;`; write `[repo]`.
- **Budgets shorten the tail** — Claude Code truncates the listing at 1,536 characters, Codex shortens descriptions once the list passes 2% of the context window, Antigravity drops the largest descriptions first. When a host's listing budget overflows, skills are listed by name only and cannot trigger on keywords. Aim for 400 to 600 characters, and make the first sentence route on its own.
- **Write the description as a quoted string** — unquoted text that contains `: ` is invalid YAML, and some hosts drop the skill without a message while a permissive test parser still passes. After installing, check that the host lists the skill.

## Keep the body lean (progressive disclosure)

- Three levels: metadata (always loaded) → SKILL.md body (loaded on trigger; keep ≤~500 lines) → bundled files/scripts (read or executed only when needed). In a session the body stays for the whole conversation — every line is a recurring token cost.
- **Add only what the model does not already know** — project conventions, edge cases, specific tools. Challenge each line: "would the agent get this wrong without it?" Cut what fails.
- **References ≤1 hop** from SKILL.md, each with a **load condition** ("Read api-errors.md if the API returns non-200"). Never chain SKILL → a → b. A reference over 100 lines opens with a table of contents.
- **The floor goes inline** — what must hold even if nothing else is read (safety rules, the output language, the one mandatory step) lives in SKILL.md itself. Weaker models stop at the second hop, so a rule that lives only in a reference is a rule they never read. An explicit list of what to read beats a chain of prose pointers.
- **Commands run as written** — give the complete signature with every required flag, and mark placeholders so that nobody can copy them literally. Models paste what a skill teaches.

## Write instructions the weakest model can follow

- **Imperative commands, never inferences.** Brief the model like a brilliant but context-free new hire: define terms, give ranges/defaults, state constraints it would otherwise guess.
- **One idea per line** — numbered/bulleted atomic steps when order or completeness matters; explicit branches ("If X do this; otherwise skip to step 5"). Never bury several requirements in one paragraph.
- **One term per concept** — always "API endpoint", never URL/route/path interchangeably. Drop near-synonym conditions ("if missing" beside "if incomplete").
- **Affirmative action steps** — name the desired behavior ("Respond in prose") over prohibitions ("Do not use markdown"); models handle negation unreliably. Reserve **"never"** for genuine invariants and pair each with its motivation ("read aloud by TTS, so never use ellipses").
- **Match freedom to fragility** — heuristics + why for open tasks (code review); exact, ordered, "do not modify" steps for fragile ones (DB migrations). Strong imperatives only for real invariants.
- **Pin the output** — exact format + at least one worked example in that format; three concrete examples beat twenty rules.
- Put the task and load-bearing constraints at the **start**; in long bodies **repeat** the critical invariants near the **end** — attention sags in the middle.

## Validate triggering before shipping

- Validate the frontmatter with `skills-ref validate [skill dir]`, the reference checker of the Agent Skills standard.
- Build ~18–20 labeled queries dominated by **near-miss negatives** (they share keywords but need a different skill); run each a few times for a trigger rate.
- **Tune on the weakest model you will serve.**
- Diagnose by direction: should-fire misses → description too narrow (broaden); should-not-fire hits → too broad (add specificity + negative scope, or gate to manual invocation).
- Gate irreversible/side-effecting skills (deploy, send) to explicit invocation: `disable-model-invocation: true` in Claude Code, `policy.allow_implicit_invocation: false` in Codex's `agents/openai.yaml`; elsewhere, say in the description that it runs only when asked. Never rely on auto-trigger for what you can't undo.

## Validate behavior

1. Run 3 realistic tasks without the skill and note what goes wrong (baseline).
2. Run them with the skill; each rule must fix a baseline failure or be cut.
3. Repeat on the weakest target model.

## Gotchas

- **Dial back shouty caps** — "CRITICAL: You MUST ALWAYS…" makes current models over-trigger; prefer "Use when…". Emphasis is not clarity.
- **A skill is episodic** — it fires once, its text dilutes as the conversation grows, and subagents start without it. A rule that must hold on every turn, or inside subagents, needs the host's enforcement layer: a hook that blocks or asks, or a line in the repository's instruction file. A better description only helps the first trigger.
- **One `SKILL.md` per skill folder** — hosts that scan recursively index a nested `SKILL.md` as another skill, and others cannot invoke it at all. Keep internal doctrine in plain reference files, and keep staging or backup copies out of the folder the host scans: a leading dot does not hide them.
- **Multi-host caveat** — this guidance is measured mostly on Claude. On other hosts (Codex, Gemini, OpenCode, Crush) the keyword-matching, truncation points and caps-sensitivity may differ; when a host matters, verify triggering there rather than assuming it transfers.

For prose style, the `technical-writing` skill helps if available; for scaffolding a developer tool (not a skill), the `creating-tools` skill helps if available.
