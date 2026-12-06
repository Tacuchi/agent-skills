---
name: exploring-ideas
description: "Explores an idea before anyone commits to it, while it is still undecided: frames the question, reads what already exists, weighs two or three options with a recommendation, and closes with a conclusion, a research document and a proposed record of the outcome. Not for diagnosing a failure, stress-testing a decision already taken, writing a spec or a requirement, or building something the person already decided to make. Use when the person says 'explore this idea', 'look into whether', 'is it worth doing', 'should we', or in Spanish 'exploremos', 'investiguemos', 'evaluemos si conviene', 'dime si conviene', 'vale la pena'. Read-only: it changes no code."
---

# Exploring ideas

An exploration decides **whether** and **what**, never how to build.
It reads and compares: it changes no code, no database and no environment.
Talk to the person in their language.

## 1. Frame

1. Restate the idea in your own words: what they want, for whom and why, as far as they said.
2. If they did not say why they want it, ask that first, as one open question, before anything else.
3. Name the question this exploration must decide, in one line. It becomes the `Question` of the research document.

## 2. Look before asking

Read what already answers part of the question before you ask the person anything. Then say what you looked at.

- The repository: its instruction file (`AGENTS.md`, `CLAUDE.md` or the one your host reads), its `docs/` folder (earlier research, specs, plans) and the code the idea touches.
- Installed skills and tools that already cover part of the idea.
- The web only after the person allows it for this exploration; cite every page you use.

Stop reading when one of these holds:
- the evidence answers the question;
- the next step needs running code or a remote environment;
- the reading starts to answer how to build it instead of whether and what.

## 3. Read in parallel

When the reading spans three or more independent areas and your host has subagents, give each area to a read-only subagent with this brief:

```text
Goal: [the one question this area must answer]
Read only: [folders and files]. Change no file and run nothing against an environment.
Report: findings with their file paths, and what you could not verify, in under 300 words.
```

Check what each subagent reports against the files before you rely on it.
Without subagents, read the areas yourself, one after another.

## 4. Converse

- Ask one question at a time, and only when the answer changes the conclusion.
- Prefer a proposal the person can correct, with its reason, over an open interrogation.
- A decision with nameable options goes to your host's question tool, the recommended option first; a host without one gets the same options as a short labeled list in text.
- Say plainly what you found that the person may not have considered: a constraint, a conflict or a cheaper path.

## 5. Weigh the options

1. Lay out two or three real options, each with what it gains and what it costs.
2. Drop an option that works against the stated why, and say why you dropped it.
3. Recommend one, with the reason.
4. Run a short pre-mortem: assume the recommended option failed and name the most likely cause. The `critical-thinking` skill has the full check, if it is available.

## 6. Design (only when the idea changes a screen)

Skip this step when the idea changes no screen, page or visual flow.

1. List the design tools this session has.
2. Ask the person which one to use, or none. For each tool, say where it sends the description and any image you pass. With none, draw a text wireframe in the conversation.
3. Mock up the recommended option, one screen per state that matters, not the whole product.
4. Use invented sample data; real records never go into a mockup.

## 7. Close

Close when the question from step 1 has an answer, when a stop condition of step 2 holds and nothing more can be read, or when the person asks.
Close in this order, each part only after the previous one.

### Conclusion

Give it in the conversation: findings, options, recommendation, what could fail and what is still open.

### Document

Write it only inside a repository. Outside a repository, write no file: the conclusion in the conversation is the deliverable.

1. If the repository has its own way to save numbered documents (a command, a script or a rule in its instruction file), use that and skip the steps below.
2. List `docs/research/`. If a document already covers this topic, update it and create no new one.
3. Otherwise create `docs/research/NNN-research-[slug].md`. `NNN` is the highest number in the folder plus one, in three digits; an empty or missing folder starts at `001`. The slug is a few lowercase words joined by hyphens.
4. Fill every section of [the research template](assets/research-template.md). Keep its headings and write the content in the person's language.

Commit the document only when the person asks.

### Record

1. Read the repository's instruction file for how the outcome of an exploration is recorded: a card, a ticket, a row or a line in a file.
2. If it says nothing about that, say so and record nothing.
3. If it does, draft the record the way that file says and show the exact draft.
4. Write it only after the person approves, with the tools the session already has. Install nothing and sign in to nothing for it.
5. Note the record, or why there is none, in the `Record` section of the document.

## Limits

- Read-only throughout: you and the subagents you start change no file other than the research document, write to no database and run nothing against an environment.
- No secret (key, token, password) and no personal data goes into the document, the record or a subagent brief.
- A fact without a source is reported as unknown, never filled in.
