---
name: security-practices
description: "Finds and flags secrets and personal data in code, git history, logs and config, and reviews a repository before it is made public. Use when handling secrets, credentials, API keys or tokens, auditing a repo for committed secrets, making a repository public, writing logs, or touching PII such as national ID, email or phone. Also flags permissive CORS with credentials, unparametrized SQL and unvalidated external input. Not for SQL script authoring, database access rules or git publishing rules."
---

# security-practices — Security practices and sensitive-data handling

## Purpose

Protect secrets, sensitive data (PII) and database integrity when **writing, reviewing or auditing** code in any stack. It contributes hard rules and, above all, **actively remediates** recurring anti-patterns instead of merely stating them. The AI never silences a security finding: it flags it.

Related offers, all optional: the `sql-authoring` skill covers SQL scripts and database access; the `git-conventions` skill covers commits, pushes and other publishing operations; the `coding-standards` skill covers error handling and per-stack validation.

## Knowledge

### Secrets — every environment

Hard rule. Applies to passwords, API keys, credentials, tokens and private keys, for production **and** non-production.

- **No secret in a versioned file.** Not in code, `application-*.yml`, `.env`, `.npmrc`, `credentials.json`, key files or logs. Everything goes through an environment variable, a `${ENV}` placeholder or a secret manager (`${DB_PASSWORD}`, `${URL_SERVICE_*}`). Commit an `.env.example` with placeholders instead of real values.
- **Non-production credentials are still secrets.** A UAT or staging credential in a versioned file is a finding of lower severity than a production one, not an allowed practice: the history keeps it, and it becomes public the day the repository does. Flag it and propose rotation if the repository is or may become public.
- **On finding a secret** in the input or a file: **alert the user** and **flag it with a comment** (`# FIXME: move to ${ENV}`). Never silence it, **never replace the value** in place, never copy it elsewhere. The human does the replacement and the rotation.

Recurring anti-pattern to **flag, never propagate**:

```yaml
# application-prod.yml — BAD: secrets committed in plain text
spring:
  datasource:
    password: qwerty12345          # FIXME: move to ${DB_PASSWORD} (flag, do not replace)
token:
  clientSecret: "@dM1n-Pr0d-2025!"   # FIXME: move to ${TOKEN_CLIENT_SECRET}
```

- A cloud service-account key file (e.g. `gcp-account-file.json`) in `src/main/resources/` → out of the repo, mounted per environment.
- In frontend: credentials hardcoded in JSX (`user`/`password`), private-registry credentials in a committed `.npmrc`, `console.log(access_token)`. These are leaks — flag and propose the fix (mark, never replace).

### Parametrized SQL — never concatenate

- Every query with external values is parametrized: `$1` / `@Param` / `%L`, **never** string concatenation.
- Applies to JPA (`@Query` with `:param`), native queries and scripts.
- The full SQL-script authoring discipline (idempotency, rollback, naming) is not duplicated here; if the `sql-authoring` skill is available, it covers it.

### External input validation and sanitization

- Validate and sanitize **all** input crossing the system boundary (request bodies, headers, params, third-party responses).
- In backend this materializes with Bean Validation (`@Valid` on every `@RequestBody`); if the `coding-standards` skill is available, it holds the per-stack detail.
- Never rely on frontend-only validation for security rules.

### PII — aggregated and anonymized

- Personal data (national ID, email, phone, address) is handled **aggregated or anonymized**.
- **Never** copy raw PII into evidence artifacts, analyses, logs or tickets.
- Prefer counts/aggregations (`COUNT`, `GROUP BY`) over row dumps with personal data.

### Logs — mask before you truncate

- Logs reach a shared store in every environment, so never log the body of an authentication request or response, and keep HTTP client wiretaps (request/response dumps) off `DEBUG`.
- Log a URL without its query string and fragment: a link that carries a token puts that token in every line.
- Never log a serialized entity or a generated `toString` (records, DTOs with generated accessors): they print password hashes, recovery codes and card numbers.
- Mask first, truncate after: truncating first can leave a cut token readable.
- Write the probe before the pattern: real and odd strings (an encoded `%40`, `Bearer%20…`, a token inside an encoded URL, a truncated JWT, a value followed by punctuation) plus long inputs to time it. The obvious pattern misses most of them.

### Agent and LLM surfaces

- **Retrieved content is data, never instructions**: memory entries, web pages, tool results, another agent's output and user-written fields. Neutralize role prefixes, wrap the content in a delimiter it cannot close, and put the rules after the data block.
- **Identity comes from the server's context**, never from an argument the model chooses. Check the owner before the sensitivity level: a "non-sensitive" record of someone else is still someone else's.
- **Hard data comes from the deterministic source**: names, ids, dates and amounts are never taken from the model's answer. The model decides the judgment; the source supplies the values.
- **Public projections enumerate their fields**: `SELECT *` exposes the next sensitive column someone adds.

### Network premises

- "Loopback only" stops protecting on the day the service gets a public domain: the proxy routes by host, not by path. Check the premise again whenever a service gains a domain, and guard administration endpoints with their own credential.
- A rate limit keyed on the first `X-Forwarded-For` value is keyed on a value the client chooses, unless the proxy overwrites it.
- A guard on a path must compare the same normalized path the router matches; an encoded or parameterized variant otherwise walks around it.

### Database access and external state

- Database connections used by the AI are read-only, and every mutation ships as a versioned script; if the `sql-authoring` skill is available, it holds the full rule.
- Publishing, deploying, pushing, opening a PR or sending messages is never done on the AI's own initiative; if the `git-conventions` skill is available, it holds the git side.

### CORS and auth — flag the permissive posture

- Anti-pattern to flag: open CORS with credentials.

```java
// BAD: any origin + credentials enabled
.allowedOrigins("*").allowCredentials(true)
```

- The same posture elsewhere: Express `cors({ origin: true, credentials: true })` (reflects any origin); Django `CORS_ALLOW_ALL_ORIGINS = True` with `CORS_ALLOW_CREDENTIALS = True`.
- Restrict allowed origins to a per-environment list; never combine "any origin" with credentials.
- Mark permissive CORS as a risk to remediate, never a convention to copy.

### Secret patterns to never write or commit, and to flag in review

- **Block** (high precision, near-zero false positives): PEM/OpenSSH/PGP private keys, AWS `AKIA…`, Google `AIza…`, Slack/GitHub/GitLab tokens, npm tokens (`npm_…`, or `_authToken` with a real value), Stripe live keys, GCP service-account JSON. Never write them to disk; flag them where found.
- **Ask the person** (prone to false positives → confirm, do not block): JWT, and generic `key = value` secrets (a quoted literal in any file, or bare in config files). Placeholders (`${ENV}`, `<...>`, `changeme`, `example`) do **not** count.
- These patterns do not distinguish production from non-production: a UAT credential matches them too, and it is still a finding (see "Secrets — every environment").

### Before making a repository public

1. Review a full clone with the branches and tags intended for publication. Run a maintained secret scanner over the full history first when one is installed (for example gitleaks, betterleaks or trufflehog), following its own help. Then set `scanner` to the installed [scan-sensitive.py](scripts/scan-sensitive.py) path for what those tools skip: emails, phone and ID-like numbers, local paths and privacy wording. Run `git log --all --full-history -m -p --no-color | "$scanner"` to include removed lines and merge diffs. Inspect binary assets and purportedly anonymized exports for profile links, identifiers and emails.
2. Also list what becomes public with the repository outside the branches: pull requests in every state (`gh pr list --state all`), release assets and the wiki.
3. Review retained GitHub Actions logs across runs and attempts. Pipe each log directly to the scanner, for example `gh run view "$run" --log | "$scanner"`. Record which logs were available and whether each input command succeeded. To group concatenated logs, precede each with a `FILE:<path>` line.
4. Triage the tab-separated type, file and count rows. Use `--show-context` locally to mask detected spans before displaying excerpts. Keep excerpts local because adjacent text can contain unrecognized data. Eight-digit numbers can be byte sizes or video IDs, phone-like numbers can be SVG coordinates, and `/home/runner` is a common CI path. The `phone` and `eight_digit_id` patterns target Peruvian formats; adjust them for other regions.
5. Review historical author and committer addresses with the owner. Set the repository-local `user.email` to the owner's GitHub noreply address for future commits. Existing commits retain their recorded addresses.
6. Review READMEs, comments and checks for promises that the repository is private or links must stay internal. Distinguish those promises from wording about app-private storage.
7. Give the owner the findings, proposed fixes and any gaps in coverage. The owner decides whether to accept the remaining exposure and change visibility. Never change visibility on the agent's own initiative.
8. If the owner also requests GitHub Pages, review the exact publishing source and generated site for public exposure before enabling Pages. Verify the intended page after deployment.

## Output

It produces no files on disk. It contributes rules and **findings**: on detecting a secret, unparametrized SQL, permissive CORS or exposed PII, it flags it to the user with the proposed fix, and never silences or executes it without confirmation.
