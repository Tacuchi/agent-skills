# Board contract

What a board must have for the skill to use it, how to create one, and the configuration file that points the skill at it.

The skill addresses every property and state by **role**. The configuration file maps each role to the name that board really uses, so a board can be in any language.

## Tasks base

One row per card. A card is one delivery or one errand, never one technical task.

| Role | Property type | Required | Holds |
|---|---|---|---|
| `name` | title | yes | Short name of the card |
| `status` | status, or select | yes | One of the five states below |
| `project` | relation to the projects base | yes | The project the card belongs to |
| `spec` | text | yes | Spec number in the hub, or empty |
| `plan` | text | yes | Plan numbers in the hub, separated by commas, or empty |
| `closed` | date | yes | Day the work closed |
| `type` | select | no | Kind of work; the skill never writes it |
| `owner` | select | no | Who does it: the person or an agent; a report uses it to find what waits on the person |
| `evidence` | text | no | Proof of the close: a sync writes the plan and its closing commit when it is empty |
| `closes_project` | checkbox | no | Marked: the project is not finished without this card. A report gives progress over the marked cards |

A board may have more properties, such as notes. The skill never reads or writes them.

## States

| Role | Default name | Notion status group |
|---|---|---|
| `backlog` | Backlog | To-do |
| `todo` | To do | To-do |
| `in_progress` | In progress | In progress |
| `blocked` | Blocked | In progress |
| `done` | Done | Complete |
| `discarded` | Discarded | Complete; optional |

Only a person or an agent working a card sets `blocked`. A sync never sets it and never clears it. A sync sets `discarded` only on the card of an abandoned spec, and never moves a card out of it.

## Projects base

One row per project.

| Role | Property type | Required | Holds |
|---|---|---|---|
| `name` | title | yes | Project name |
| `hub` | text | yes | The hub name, or a path that ends in it |
| `next_step` | text | yes | The one thing to do next in the project |
| `last_activity` | date | no | Day of the newest commit of the hub and its sources |

A sync finds the project of a hub by the last segment of `hub`, and by `name` when no `hub` matches.

## Hub documents

A sync reads a hub's documents; it never writes them.

| Document | Path | Lines the script reads |
|---|---|---|
| Spec | `docs/specs/NNN-spec-SLUG.md` | `status:` in the front matter: `draft`, `ready-for-plan` or `abandoned`. A spec without it counts as a draft |
| Plan | `docs/plans/NNN-plan-SLUG.md` | In its header: `> Derived from docs/specs/NNN-spec-...` names its spec; `> Estado:` is its state, where `done` means finished and `abandoned` means dropped; `> Cierre: YYYY-MM-DD` is its close date |

`NNN` is the number a card carries. A plan with no `Derived from` line has no spec and gets a card of its own while it is open.

## Creating a new board

Create the pieces in this order, with the default names of the configuration example below.

1. **Projects base**, with `name`, `hub` and `next_step`. The optional roles are not created; a person adds them to a board later and maps them in the configuration. Add a select for the project's own state and one for its priority if the person wants them; the skill does not use them.
2. **Tasks base**, with every role of the table above. Make `project` a two-way relation, so each project row lists its cards.
3. Default options: type `Feature`, `Improvement`, `Bug`, `Errand`, `Research`; owner `Me`, `Agent`.
4. In the tasks base, a formula that is true when the state is the `done` one. In the projects base, two rollups over that formula: the percentage of cards done, and the count of cards not done.
5. The views of the next section.

## Views

| View | On | Definition |
|---|---|---|
| Board by state | tasks | Board grouped by `status`, showing project and owner |
| Board by project | tasks | Board grouped by `status` and sub-grouped by `project` |
| Waiting on the person | tasks | List filtered to `owner` = the person and `status` not `done` |
| Analysis | tasks | Charts: cards per state; cards per project stacked by state; open cards per owner |

Create the first three before Analysis. Charts depend on the Notion plan: when Notion rejects them, report it and leave the other views in place.

## Configuration file

Path: `~/.config/notion-project-board/config.json`, or the file passed with `--config`. It holds the addresses of the person's bases, so it stays on their machine and never enters a repository.

```json
{
  "tasks": {
    "data_source": "collection://TASKS-DATA-SOURCE-ID",
    "properties": {
      "name": "Name",
      "status": "Status",
      "project": "Project",
      "spec": "Spec",
      "plan": "Plan",
      "closed": "Closed",
      "type": "Type",
      "owner": "Owner",
      "evidence": "Evidence",
      "closes_project": "Closes project"
    },
    "statuses": {
      "backlog": "Backlog",
      "todo": "To do",
      "in_progress": "In progress",
      "blocked": "Blocked",
      "done": "Done",
      "discarded": "Discarded"
    },
    "person": "Me"
  },
  "projects": {
    "data_source": "collection://PROJECTS-DATA-SOURCE-ID",
    "properties": { "name": "Name", "hub": "Hub", "next_step": "Next step", "last_activity": "Last activity" }
  }
}
```

- Replace both `data_source` values with the data source addresses that fetching each base returns.
- `properties.type`, `properties.owner`, `properties.evidence`, `properties.closes_project`, `statuses.discarded`, `projects.properties.last_activity` and `person` are optional; leave out the ones a board does not have. Without `person`, a report lists nothing as waiting on the person.
- A `new_card` key from version 1 is ignored: a sync no longer creates cards.
- `person` is the option of `owner` that means the person themselves.
- Run `board.mjs check` after every change to this file.
