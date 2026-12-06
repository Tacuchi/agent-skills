# Notion steps and traps

How to hand Notion data to `board.mjs` and how to write its output back. Tool names differ between hosts; read your Notion tools' own descriptions for their exact parameters.

## Reading

- **Schema of a base.** Fetch the data source and save its schema as a JSON file: an object keyed by property name, each with its `type` and its `options` or `groups`, copied from the `<data-source-state>` block of the result. `board.mjs check` also accepts the whole saved result and finds that block itself.
- **Rows of a base.** Query the data source for rows and save the result object as a JSON file. `board.mjs` accepts an object with a `results` array, or the bare array.
- **Ask for less.** Request only the properties the configuration names, and for a sync only the cards of one project that carry a spec or plan number. Fewer rows and columns mean less to copy and fewer copying mistakes.
- **Pagination.** When a result says there are more rows, query the next page and append its rows to `results` before saving. A sync that reads half the board lists as without a card work that already has one.
- **Without the query tool.** Some Notion plans do not allow querying the rows of a base. Read them another way and save the same file:
  - *One hub:* fetch the project row; its relation to the cards lists their page URLs. Fetch each card and keep the ones with a spec or plan number.
  - *Every project:* search the projects data source with an empty query, restricted to that data source, following every page of results. Fetch each project row, then its cards as above.
  - *Saving:* each fetched page gives its properties as a JSON object. Save one row per page: that object plus the page `url`. A relation comes as an array of URLs, which `board.mjs` reads as it reads the query format.
- **Copy, do not rewrite.** Write the rows to the file exactly as the tool returned them, including each row's `url`. Rewriting them from memory drops properties and loses cards.

## Value formats in rows

| Property type | How a row carries it |
|---|---|
| Title, text, select, status | A plain string with the visible name |
| Relation | A string that holds a JSON array of page URLs |
| Date | Keys `date:PROPERTY:start` and `date:PROPERTY:is_datetime`, where PROPERTY is the property name |

`board.mjs` reads these formats and prints `properties` in the format a page create or update expects: a relation as an array of page URLs, a date as its two `date:` keys. Send `properties` as printed.

## Writing

- **Create a card.** Create a page whose parent is the tasks data source, with the printed `properties` plus the title property set to the approved name.
- **Update a card.** Update the properties of the page at `url`. Send only the printed keys; an update that also sends the title or the notes overwrites what the person wrote.
- **Rename versus content.** A page's title changes through a properties update. Replacing a page's content does not rename it.
- **A write that fails.** Stop applying the list, and report which changes were applied and which were not. Run the sync again later: it only proposes what is still missing.

## Creating a board

- A base created under a page is appended at the end of that page. Reorder the page only when the person asks.
- Create the projects base before the tasks base: the relation needs its target to exist.
- A two-way relation adds a property to the projects base. Name it after the cards, so each project page lists them.
- A rollup needs the relation and the formula to exist first.
- Dashboards and charts are not available on every Notion plan. Create the three core views first, then try the analysis view, and report a rejection instead of retrying.

## What never goes to Notion

Spec or plan text, secrets, credentials, tokens, customer or personal data. A card holds a short name, numbers, a state and a date.
