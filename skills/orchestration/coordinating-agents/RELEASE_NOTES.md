# coordinating-agents 2.0.0

New description. It names the capability first (supervising coding agents in an external orchestrator and verifying each result), lists the hosts and ends with a negative scope: not for staffing a whole task or for the host's native subagents. A changed description makes this a major version.

Run authority is carried through dispatch, receipt, blocked input and recovery. Only the master makes an explicitly requested commit, after verification, unless the profile forbids commits.

Human authorizations. A worker's recommendation is shown as its opinion. Do not press keys for the person, infer the answer from earlier instructions or hand the decision to the blocked worker. Keep the block until the person answers; an answer does not carry over to a similar request.

One decision table replaces the duplicated supervision steps. Restored rules: never split, send to, resize or close your own pane or one outside the assignment; the installed help wins over a reference and a live observation wins over the help; ask workers to raise route, split and save decisions as questions.

New `references/examples.md` with nine synthetic traces: blocked worker, delegated routine, general authorization, uncertain send, timed-out split, restart, model, launch default and finished run.

Adapters. Herdr: start agents with `cd` into the folder and check `foreground.cwd`, read `status.kind`, treat child reports as reports, and record the 120 × 40 hidden-tab size, the fresh pane for relaunch and the watcher for app-created panes. Orca: ask the person before registering a folder. Also updated: Dorothy's skipped-permission startup, Paradev targeting, T3 options, AgentsRoom spawn and recovery fields, teamctl restart scope and the Codex and Claude Code question dialogs.

Permissions. Window access is split: reading (`herdr-app --skill`, `commands`, `ls`, `status`) is low risk; the four layout operations (`tab.new`, `pane.split`, `tab.select`, `layout.resize`) are high risk because creating a tab or pane can launch a program. Remove any broad `herdr-app do` allow rule saved earlier in the host settings by hand. The permission script prints its usage on `--help`, and in Codex its question offers one write option that names the repo's single Codex rules file.

Acquire the whole skill directory at `skill/coordinating-agents/v2.0.0` when that tag is published. The package works independently and includes its own MIT license.
