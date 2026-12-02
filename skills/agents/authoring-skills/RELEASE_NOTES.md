# authoring-skills 2.0.0

Guides writing an agent SKILL.md: a description that works as a trigger, a lean body with progressive disclosure, imperative steps the weakest model can follow, and trigger and behavior tests before shipping. It needs no other skill; the skills it mentions are optional.

Version 2.0.0 rewrites the `description`, so hosts match it differently: that is why it is a major version. It adds the host facts that decide whether a skill is listed at all: the name charset, no angle brackets in a description, and the listing budgets of Claude Code, Codex and Antigravity, with a target of 400 to 600 characters. It names the mechanisms that keep a side-effecting skill from firing on its own, and adds a behavior test: run the tasks without the skill, then with it.

Acquire the whole `authoring-skills` directory from `Tacuchi/agent-skills` once the ref `skill/authoring-skills/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
