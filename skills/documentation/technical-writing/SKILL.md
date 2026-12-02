---
name: technical-writing
description: "Sets the style of technical prose — commit messages, PR descriptions, READMEs, docs, notes, release notes: short sentences, lists over prose, one idea per line, no filler, wording chosen by audience. Use whenever writing or editing such text, even a short one, and even when nobody asks for good writing. Not for interface copy such as labels, buttons and error messages, nor for the shape of a commit."
---

# technical-writing — Clear technical writing

## Purpose

Style and format rules for **all technical prose**: commit messages, PR descriptions, documentation, notes, decision records, release notes. Short sentences, lists over prose.

This skill covers **how the text is written**. The commit's shape (one line, what-not-how, propose-first) belongs to the `git-conventions` skill, and diff discipline (atomic, one concern) to the `reviewing-code` skill, when they are available. Interface copy (labels, buttons, error messages) follows the product's own voice, not these rules.

## Knowledge

### The 7 rules

1. **Short sentences**: ~15 words max. Past 20, split in two.
2. **Lists over prose**: 3+ parallel ideas go in bullets. Prose only to narrate.
3. **One idea per line**: if a bullet uses "and" or ";" to sneak in a second idea, split it.
4. **"What + why" on one line**: format `<what>: <short why>`. No separate paragraph for the why. Decision records are the exception: they keep two labeled lines.
5. **No jargon or odd abbreviations**: common words. Technical terms (MCP, C4) OK; invented abbreviations (e.g. "TLDR of the CTX") no.
6. **No filler**: delete `"it is important to note that…"`, `"it is worth highlighting…"`, `"as mentioned…"`, `"in conclusion…"`. The idea goes first.
7. **Active voice, present tense**; address the reader as "you" in instructions.

### Words to avoid / prefer

| Avoid | Prefer |
|---|---|
| "it is important to note that" / "it is worth highlighting" | (delete, start with the idea) |
| "in other words" / "furthermore" | (delete) / "also" |
| "we proceed to" / "carry out" | direct verb / "do" |
| "implement the functionality of X" | "implement X" |
| "perform the validation of" | "validate" |
| "for the purposes of" / "within the framework of" | "for" / "in" |
| "notwithstanding" / "previously mentioned" | "but" / "earlier" |
| "TLDR", "FYI", "WIP" | write the full word |

### Audience lexicon

For readers outside engineering (operators, management), prefer the plain functional term. Technical terms only in technical context (code, troubleshooting, engineering comments).

| In functional prose use | Instead of |
|---|---|
| put live / make available | deploy / deployment |
| combine the changes | merge |
| service / web address the system calls | endpoint |
| proposed change | PR / pull request |
| automated build and release steps | pipeline |
| undo the change / go back to the previous version | rollback (technical OK) |
| data sent / data received | payload |

Quick decision rule: read by an operator or management? → functional term. Read by a developer in a diff or a log? → technical term allowed.

### Before / after example

Before:

```
It is important to note that each call implies a round-trip to the MCP server in addition to the consumption of tokens corresponding to the response JSON.
```

After (−50%):

```
Each MCP call costs a round-trip and the tokens of the JSON.
```

Functional prose with technical terms, before:

```
After the merge to staging the pipeline runs and the deploy of the endpoint is ready.
```

After (functional lexicon):

```
After the changes reach staging, the release runs and the service is ready to go live.
```

### Decision records

Use the decision-record format the repository already has. For architecture documentation, the `project-docs` skill, if available, owns the format.

If the repository has none, write a short record: only the **non-obvious** gets recorded; trivial decisions are not written.

```md
## Validate permissions only in the frontend
**Decision**: role validation lives only in the FE.
**Why**: the backend does not need the logic; it avoids duplicating the rule.
```

- The title is the decision in one line.
- Body = `**Decision**:` + `**Why**:`. No "alternatives considered" unless it adds value.

Dense decision, before:

```
It was decided, after analyzing the alternatives, to implement role validation only in the frontend, given that the backend does not require the logic and it avoids duplicating the rule.
```

After: the short record above.

### When long prose IS allowed

- Executive summaries where the decision needs 4-6 sentences to hold.
- The causal chain of an incident (a root cause may need a paragraph).
- UX tradeoffs that need explanation.

Even there: simple chained sentences, never long ones.

### After cutting, read the whole text again

- Compressing prose deletes more than intended: a rule, a section of exclusions, the verb of a sentence. After trimming, read the whole document again, not the diff.
- Leave old changelog entries as they are: a count that was right when written is history, not an error to fix.

### Application by document type

- **commit messages**: one line, what changes (not how); no jargon, no filler. The exact shape and the propose-first policy belong to the `git-conventions` skill, if available.
- **PR descriptions**: brief summary + change bullets; no corporate filler.
- **decision records**: the repository's own format; without one, the short record above.
- **docs / manuals / reports**: operator/management audience; functional wording, bullets over prose, no filler.

### Note on where docs live

Artifact routing (which folder a document goes to, how it is named) is governed by the project's own conventions or tooling, **not this skill**. Here only the content's writing is defined, never its location. One detail that does matter while writing: parsers depend on **stable canonical headings** — the body can be freely simplified or translated, but never rename the headings or touch machine-read markers (such as HTML comment markers).

## Output

None of its own. The skill contributes rules; the `.md`, the commit or the message is written by whoever consumes it.
