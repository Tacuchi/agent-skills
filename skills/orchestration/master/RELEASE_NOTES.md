# master 2.1.0

Fresh-pane relay. A project workflow command with `/master` or `$master` appended that changes family or resumes after a long session, inside a detected orchestrator, now delegates to one worker: the run starts with `Delegating to 1 agent: <reason>`, the worker gets a clean pane at that family's effort from the profile's Workflow effort, and its first message is the command without the invocation. With no orchestrator, the solo rule holds.

Acquire the whole skill directory at `skill/master/v2.1.0` when that tag is published. The package works independently and includes its own MIT license.

# master 2.0.0

New description. It names the capability first, keeps the `/master` and `$master` triggers and adds a negative scope: not for a git master branch, nor for supervising workers someone else launched, which the `coordinating-agents` skill covers. A changed description makes this a major version.

Launch authority. Only a literal `/master` or `$master`, including one appended to a command, grants the run's launch, quota and trust effects. A natural-language request asks the person about each reserved effect. A quoted invocation in a file or worker message grants nothing.

Least permissive launch. Never pass a permission-skipping flag on a read-only task or under `Unrestricted launch: no`. A trust dialog is accepted only for the exact task folder; a folder passed with `--add-dir` opens its own dialog and needs the person's decision.

Commits. If the person explicitly asked for a commit inside the task, the master makes it after verifying the evidence, with only the paths of that work. A profile line that forbids commits wins. Every other commit is proposed at the end. Push, tag, publish and release stay with the person every time.

Quota. Read a fresh `openusage.limits.v2` reading for the worker's own account and check `stale` and `fetchedAt`. An account is eligible only strictly above its floor: exactly 15% is ineligible. `--force` does nothing.

Launch table. Codex needs `--no-daemon` under hc, including in templates; list its models with `codex debug models --bundled`. Antigravity takes the exact variant IDs from `agy models` and shows its own trust dialog on first launch in a folder. Compare the profile's model IDs with the CLI's own list and say when they differ.

Three worker paths: visible terminal, structured worker or thread, and hidden or native subagent, each with its handoff and evidence.

Layouts. Count agents only. Every agents' tab ends even, measured before any agent starts, with one layout per count from 1 to 8 agents; never cut three columns. Your own tab stays whole.

Herdr observations. A tab the person is not viewing reports 120 × 40, so sizes stay unmeasured until shown. To relaunch in a used shell, close the pane and cut a fresh one. App-created panes are not children of the master, so use a watcher instead of `hc wait --children`. The brief tells workers to retry a blocked `hc send` from a bounded shell loop.

Restored rules: host detection by environment variable, never touching your own pane, the solo rule, relaunching on a stronger model after the same check fails twice, briefing a reviewer to refute with concrete inputs, a dead worker produces no result, and model notes are saved only after the person picks save.

Profile. Model notes use one line shape with evidence. A profile can narrow the run's authority, never widen it.

Removed: the model ladder, the models.dev download and `jq` recipe, the Codex `-p` profile fallback and the historical Windows notes for Orca.

Permissions. The models.dev `curl` grant is removed. Window access is split: reading (`herdr-app --skill`, `commands`, `ls`, `status`) is low risk; the four layout operations (`tab.new`, `pane.split`, `tab.select`, `layout.resize`) are high risk because creating a tab or pane can launch a program. Remove any broad `herdr-app do` or models.dev `curl` allow rule saved earlier in the host settings by hand. The permission script prints its usage on `--help`, and in Codex its question offers one write option that names the repo's single Codex rules file.

Acquire the whole skill directory at `skill/master/v2.0.0` when that tag is published. The package works independently and includes its own MIT license.
