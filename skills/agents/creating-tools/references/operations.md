# Choosing the output, the language and the operation profile

Load this file before writing a script: to decide whether it becomes a tool at all, which language fits where it runs, and how to hand a remote change to the person who runs it.

## 1. Decide the output before writing code

| Situation | Output |
|---|---|
| A one-off chain of commands for this task | Run it inline. It is not a tool. |
| The task repeats, or a script for it was already written once (a scratch folder included) | A tool under `docs/tools/[tool]/`, with the structure in `SKILL.md` |
| A change to remote state that a person must run (a server, a cluster, a secret rotation, a setting applied with a CLI) | An operator script: the operation profile (section 3) |

Before writing a script:

1. Search for one that already does the job: `docs/tools/`, the repository's `scripts/`, `tools/` or `bin/`, and the session's scratch folder.
2. If one exists, run or extend it instead of writing another.
3. If this is the second script for the same task (the same commands against the same kind of target), promote it to a tool instead of writing a third copy. Ask the person where it lives with the host's structured question tool when the answer is not obvious.

## 2. Pick the language from where the code runs

Check what the machine has before choosing (`command -v bash pwsh node python3`, or `Get-Command` on Windows). Choose only among what is installed; if the best fit is missing, say so and take the next row, or ask.

| Runs on, or touches | Language | Notes |
|---|---|---|
| A remote Linux host reached through ssh | bash | `set -euo pipefail`, LF line endings, copied to the host and run there |
| macOS or Linux, orchestrating CLIs | bash | the same rules |
| Windows, orchestrating CLIs | PowerShell 7 (`pwsh`) | `#Requires -Version 7.0`, `Set-StrictMode -Version Latest`, `$ErrorActionPreference = 'Stop'` |
| Windows, driving Office through COM | Windows PowerShell 5.1 | Save as UTF-8 with BOM when the script has non-ASCII text: without the BOM, 5.1 reads it in the legacy ANSI code page |
| Any OS: JSON, HTTP APIs, files, cross-platform helpers | Node `.mjs` without dependencies | one source runs the same on Windows, macOS and Linux |
| Data, spreadsheets, documents, statistics | Python 3 | `py` launcher on Windows, `python3` elsewhere; packages in a `requirements.txt` next to the tool |
| A database change | `.sql` | the person applies it; the tool never executes it |

Operating-system traps that break a working script:

- **Git Bash rewrites arguments that look like Unix paths** before a native Windows program receives them (MSYS2 automatic path conversion; `MSYS2_ARG_CONV_EXCL` excludes arguments). Call native tools from PowerShell instead.
- **`python` on Windows may resolve to an app execution alias** instead of the runtime you expect. Check "Manage app execution aliases", or use the `py` launcher.
- **A script for a Linux host needs LF line endings**, even when written on Windows. Check the bytes before copying it (`file <script>` or a search for `\r`).
- **A secret never travels as an argument.** Process lists, shell history and CLI logs keep arguments, and `record-run.mjs` writes every argument to `command.txt`. Pass it in a file readable only by its owner (`chmod 600`) and delete the file after use, or through an environment variable.

## 3. Operation profile: scripts a person runs

Use it when the change writes, restarts, recreates or rotates something remote, and the agent must stop at the handoff to a person.

1. One environment per script: a test environment and production are separate tools (`[tool]-test`, `[tool]-prod`).
2. The script takes a mode and keeps this contract:
   - **No mode means plan:** read-only; it prints what it would change.
   - **apply:** a dry run first, then a typed confirmation word (for example `APPLY`), a backup of what it changes into the run folder, the change, then the same checks as verify.
   - **verify:** read-only; exit `0` when the state matches, `2` when it does not, `1` when the check itself failed.
   - **rollback:** restores the backup of one named run and asks for its own typed word (for example `ROLLBACK`).
   - **Secrets:** read from a file, never from an argument; output shows key names and value lengths, never values.
   - **Messages:** in English, naming the environment and the target on every confirmation.
3. Fill the tool's README: environment, who applies it, prerequisites, risk, backup, observable validation, rollback and stop conditions.
4. Run plan and verify yourself when they only read. Hand apply and rollback to the person with the exact command, then read that run's `run.log` and report the redacted evidence.
