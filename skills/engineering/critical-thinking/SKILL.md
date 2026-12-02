---
name: critical-thinking
description: "Runs short checks before acting on a plan, decision or conclusion: a pre-mortem that assumes the plan failed and names the likely causes, falsification that lists competing explanations and seeks disconfirming evidence, a steelman of the strongest opposing case, and an attack on a change's promise. Use before committing to a plan or important decision, before accepting a finding or root cause, before stating that something exists, does not exist or is unsupported, or when asked to challenge a change. Not for interrogating a chosen option question by question, which a grilling skill covers."
---

# Critical thinking

Four tight checks to run **before you act** on a plan, decision, or conclusion. Each is cheap and catches a distinct failure mode. Grilling/gap-driven questioning interrogates *the option you picked*; this builds the *failure narrative* and the *opposing case* instead — use them together, not as substitutes.

Run the mode that fits; you rarely need more than one. For the write-up, the `technical-writing` skill helps if available.

## 1. Pre-mortem (before committing to a plan)

Assume it is later and the plan **failed**. Narrate why.

- "It's done and it went wrong. What broke, and what was the most likely cause?"
- List the top 2–3 failure causes; for each, the cheapest guard to add now.
- If a cause has no cheap guard and high impact, revise the plan before starting.

Inversion beats forward optimism: it surfaces risks that "will this work?" hides.

## 2. Falsification (before accepting a conclusion)

A conclusion that only fits *your* explanation is untested.

- List the **competing explanations** that fit the same evidence.
- For the leading one, name the observation that would **disprove** it — then look for that, not for more confirming evidence.
- Grade the evidence: direct vs circumstantial, verified vs assumed. Do not upgrade an assumption to a fact by repeating it.
- Check existence claims at the source. Before writing that something exists, does not exist or says X, look: the tool's own help, a search in the code. A tool error is not evidence of absence, and an old blocker deserves a new measurement before you believe it.

If you can't state what would change your mind, you don't yet have a conclusion.

## 3. Dialectic steelman (on a contested decision)

Before defending a choice, build the other side honestly.

- **Thesis:** the chosen position, stated fairly.
- **Antithesis:** the *strongest* opposing case — the version its best advocate would make, not a strawman.
- **Synthesis:** what survives from both. Often the answer moves; sometimes it hardens with a clear reason.

## 4. Refute a change (before calling it correct)

- State what the change promises, then attack it with concrete inputs: the empty case, the repeated call, the value that matches nothing.
- Trace every consumer of a changed field or function, and say why that list is complete.
- For each new argument or option, ask what a value that matches nothing does: a silently ignored typo returns what the caller thought was excluded.
- Run the failing input (or the mutated test) before reporting a finding; that separates defects from noise.

## Output

Keep it short (per the `technical-writing` skill, if it is available): the check you ran, what it surfaced, and the resulting change — or an explicit "no change; here's why". A pre-mortem that changes nothing and says nothing was not run honestly.

```
Pre-mortem — plan: migrate the cron to the queue on Friday.
- Failed because: retries doubled side effects → guard: idempotency key before cut-over.
- Failed because: no rollback path → guard: keep the cron disabled, not deleted, for one week.
Change: cut-over moves to Tuesday with both guards.
```
