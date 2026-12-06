---
name: notion-project-board
description: "Keeps a Notion project board in step with the numbered specs and plans of a repository, one card per spec moved by its real state, and gives a status report. Use when the person asks to sync the board, update Notion cards or tasks after a spec or plan changes, set up a project board or kanban in Notion, or report project status, pending work or what is blocked. Not for writing specs or plans, for Jira, Linear or Trello, nor for copying document content into Notion."
---

# Notion project board

A high-level board of every project, kept true by each project's hub. A **hub** is a folder that keeps numbered specs in `docs/specs` and numbered plans in `docs/plans`. Three procedures: **set up**, **sync a hub**, **report**.

`scripts/board.mjs` computes from files. It never talks to Notion and needs no key. You read and write Notion with your own Notion tools, and hand the script what you read.

## Rules that always hold

- **The script decides, you apply.** Run `board.mjs diff` on every sync and show its list to the person. Write to Notion only what that list contains.
- **One approval per sync.** Show every change in one list, then ask once. Without approval, write nothing to Notion.
- **The hub is the record, the board is a view.** A card carries a short name, its numbers and its state. Never copy spec or plan text into Notion, and never write secrets, credentials or personal data there: a board is opened on phones and shared.
- **Cards are born by hand.** A sync never creates a card: it moves the cards that exist and lists the rest as without a card. The person, or an agent working with them, creates a card before its spec.
- **What a person set by hand stays.** Never change the name, notes, type or owner of an existing card, nor its evidence once written. Never touch a card that has no spec or plan number. Never add, rename or remove properties, states or views of an existing board.
- **Numbers come from the script.** A report repeats the counts `board.mjs report` prints; never count rows yourself.
- **Say what failed.** If Notion is unreachable, a query fails or a write is rejected, name the step and the changes that were not applied. Never say the board is up to date after a failed or partial write.
- Speak to the person in their language, and name new cards in the language the board already uses.

## Before you start

1. You need Notion tools that fetch a data source or a page, query or search a data source, and create and update pages; Node 20 or newer; and git, for evidence and last activity.
2. Set these once per run. `SKILL_DIR` is the directory that holds this file.

```bash
BOARD="SKILL_DIR/scripts/board.mjs"   # replace SKILL_DIR with the real path
CONFIG="$HOME/.config/notion-project-board/config.json"
WORK="$(mktemp -d)"
```

3. If `$CONFIG` does not exist, run **Set up** first.
4. Read [references/notion-steps.md](references/notion-steps.md) before your first Notion read or write in a session, and again when a Notion call fails. It says how to save results to files, which value formats Notion expects, and how to read rows when the query tool is not available on the person's Notion plan.

## Set up

Read [references/board-contract.md](references/board-contract.md) first: it lists what the board must have and the format of the configuration file.

1. Ask the person: use a board that already exists, or create one. Ask for its location in Notion.
2. **Existing board:** fetch the tasks data source and the projects data source. Match each role of the contract to the property and state names that board uses, in whatever language they are. Show the match to the person and write `$CONFIG` when they approve it.
3. **New board:** create the projects base, then the tasks base, then the views, as the contract defines them. Create the three core views before the analysis view; if Notion rejects a piece, keep going and report that piece. Write `$CONFIG` with the names you created, and give the person the link.
4. **Verify.** Save each fetch result to a file and run:

```bash
node "$BOARD" check --config "$CONFIG" --tasks-schema "$WORK/tasks-schema.json" --projects-schema "$WORK/projects-schema.json"
```

5. Exit 0 means the board is usable. Exit 1 lists each `missing` item: tell the person the property or option and its problem, and stop. On a board you just created, fix it yourself. On an existing board, the person fixes the board or corrects the match; you change neither its properties nor its states.

## Sync a hub

A sync covers one hub. For several hubs, repeat it once per hub.

1. Set `HUB` to the hub's root folder, the one that holds `docs/specs` and `docs/plans`.
2. Read the rows of the projects data source and save them as `$WORK/projects.json`. Find the row of this hub: its hub property ends in the folder name.
3. Read the cards of that project whose spec or plan property is not empty, following pagination to the end, and save them as `$WORK/tasks.json`. When the hub has no project row yet, save `{"results": []}`. Without the query tool, read the project row and then each card it links to ([references/notion-steps.md](references/notion-steps.md)).
4. Run, adding one `--source "FOLDER"` for each repository the hub declares as a source:

```bash
node "$BOARD" diff --config "$CONFIG" --hub "$HUB" --tasks "$WORK/tasks.json" --projects "$WORK/projects.json"
```

The script reads the documents and their git history itself; [references/board-contract.md](references/board-contract.md) lists the lines it looks for. The project is the one whose hub property ends in the folder name; add `--name "NAME"` when the folder is called something else.

5. If `changes`, `notices` and `untracked` are all empty and the next step still fits, say the board already matches the hub and stop.
6. Otherwise show one list to the person, in this order:
   - each `create_project`: the project row to add;
   - each `update_card`: the card name, `from` and `to`, and any number, close date or evidence it gains;
   - each `update_project`: the last activity the project gains;
   - each notice, marked as *not changed* (see the table below);
   - each `untracked` item, marked as *without a card*: its spec or plan number and the state the hub gives it. Nothing is created for it;
   - the next step you propose for the project, when it differs from `next_step`. Write it from `pending`, whose first item is the most advanced work.
7. Ask for one approval of the whole list.
8. Apply in this order, sending `properties` exactly as printed:
   1. `create_project`: create the row.
   2. `update_card`: update the page at `url`.
   3. `update_project`: update the project row at `url`.
   4. Next step: update the next-step property of the project row.
9. Report what you applied, each notice and each item without a card again, and every write that failed.

How the hub decides a card's state:

| Hub | State role |
|---|---|
| Spec in draft | `backlog` |
| Spec ready for a plan | `todo` |
| Spec with a plan that is not finished | `in_progress` |
| Spec whose plans are all finished | `done`, with the close date of the last plan, and as evidence that plan and the commit that closed it when the card has none |
| Abandoned spec | `discarded`, dated the day of the sync, when the board has that state |
| Open plan with no spec | `in_progress`, on a card of its own |

A sync only moves a card forward. Work without a card is listed as without a card while it is pending; finished history without a card stays out of the list. With the last-activity role, the project gains the day of the newest commit of the hub and its sources when it is newer than the board's.

| Notice | Meaning | Tell the person |
|---|---|---|
| `blocked` | The card is in the blocked state | It stays blocked; `hub` is the state the hub gives it |
| `ahead` | The card is further along than the hub | Nothing was moved back; they decide which side is right |
| `abandoned` | The spec was abandoned and its card is open, on a board without a discarded state | They decide what to do with the card |
| `discarded` | The card is discarded and the hub still has its work | A sync never moves a discarded card; they decide which side is right |
| `duplicate` | A second card carries the same number in the project | Only the first card is synced |
| `unknown_status` | The card's state is not in the configuration | The card was left alone |

Example of the list for a hub with one new spec and one plan just closed:

```text
Sync of hub "billing" (project: Billing)
1. Move "Invoice export": In progress -> Done, closed 2026-03-02, plan 009, evidence "plan 009 · commit 4f2a91c"
2. Last activity of Billing: 2026-03-02
Not changed:
- "Tax report" is blocked; the hub has it in progress.
Without a card:
- spec 014, To do
Next step proposed: "Plan the refunds spec (014)"
Apply these 2 changes and the next step?
```

## Report

1. Read every row of both data sources, following pagination to the end, and save them as `$WORK/projects.json` and `$WORK/tasks.json`. Ask only for the properties the configuration names. Without the query tool, follow [references/notion-steps.md](references/notion-steps.md).
2. Run the report. Add `--project "NAME"` for one project and `--days N` for another period; the period is 7 days when the person names none.

```bash
node "$BOARD" report --config "$CONFIG" --tasks "$WORK/tasks.json" --projects "$WORK/projects.json"
```

3. Answer in the conversation. For each project give the cards per state, with discarded cards apart from the open ones, what is blocked, what waits on the person, what closed in the period, its `progress` when the board marks the cards that close a project, and the next step; then the totals. Lead with what waits on the person.
4. Leave the report in the conversation. Save it to Notion only when the person asks for that.

## Reminders

- Show the output of `board.mjs diff`, ask once, then write only that list.
- Never say the board is up to date unless every write succeeded.
