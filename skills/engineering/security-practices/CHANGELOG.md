# security-practices changelog

## [2.0.0] — 2026-12-02

- Breaking: the description now names one job, finding and flagging secrets and personal data and reviewing a repository before it goes public, and points away from SQL authoring, database access and git publishing rules.
- Non-production credentials are secrets too: a UAT or staging credential in a versioned file is a lower-severity finding, never an allowed practice. The example that showed one as acceptable was removed.
- The public-repository review runs a maintained secret scanner first when one is installed, and lists pull requests in every state, release assets and the wiki.
- The scanner detects GitLab personal access tokens, npm tokens and Stripe live keys, skips common placeholder values, and says that its phone and eight-digit patterns target Peruvian formats.
- Logs: authentication request and response bodies are never logged, and HTTP client wiretaps stay off `DEBUG`.
- CORS: Express and Django equivalents of the permissive posture.
- The database access and external state sections shrank to pointers to the offers that own those rules.

## [1.2.0] — 2026-11-20

- Added a review before making a repository public covering Git history, Actions logs, commit emails, privacy assumptions and the owner's visibility and Pages decisions.
- Added a local scanner for patches, logs and marked files. It reports counts by type and file and can show masked excerpts for triage.

## [1.1.0] — 2026-11-14

- New section "Logs — mask before you truncate": URLs without query string, no serialized entities, masking before truncating, and a probe written before the pattern.
- New section "Agent and LLM surfaces": retrieved content is data, identity comes from the server's context, hard data comes from the deterministic source, and public projections enumerate their fields.
- New section "Network premises": loopback-only services that gain a domain, rate limits keyed on a client-chosen header, and path guards that compare a normalized path.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention security-practices and generalized: company-specific environments, examples and skill references, the plugin's secrets hook and the exception that allowed running SQL blocks against a pre-production database were removed, so database access stays read-only.
