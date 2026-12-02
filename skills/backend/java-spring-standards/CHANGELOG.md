# java-spring-standards changelog

## [2.0.0] — 2026-12-02

- **Breaking (`description` changed)**: rewrote the description to front-load capability and triggers without enforcing house conventions, and moved cross-skill pointers into the body.
- Established an explicit order of authority: repository's existing pattern first, current framework defaults for new code second, runtime traps third.
- Generalized house conventions: `Service` + `ServiceImpl`, Lombok (`@RequiredArgsConstructor`, POJO DTOs), and Log4j2 are now followed only when the repository already uses them; new code prefers Java `record` DTOs, plain constructor injection, Spring Boot's default Logback + native structured logging (`logging.structured.format.*`), and RFC 9457 `ProblemDetail` (`spring.mvc.problemdetails.enabled=true`).
- Added Spring Boot 4.x / Spring Framework 7.x / JDK 24+ guidance: `RestClient` (noting `RestTemplate` is deprecated as of 7.1 for removal in 8.0), Jackson 3 (`tools.jackson.databind` / `JsonMapper`), JSpecify (`org.jspecify.annotations`), `spring.jpa.open-in-view=false` on REST APIs, `spring.threads.virtual.enabled=true` (JEP 491 on JDK 24+), and excluding `spring-boot-starter-logging` on `spring-boot-starter` when using Log4j2.
- Updated path-filter guidance to recommend a `HandlerInterceptor` or the parsed request path (`ServletRequestPathUtils.getParsedRequestPath(request)`).
- Preserved every 1.1.0 runtime trap.
- New runtime traps: one read-only transaction per read request (each inherited repository call otherwise runs its own transaction and borrows its own connection), list reads return projections (to-one associations are eager by default through Jakarta Persistence 3.2), no repository call inside a loop over a page, Log4j2 has no default value inside `%X` (`%X{key:-default}` is Logback syntax; use `%equals`), and no HTTP bodies in the log in any profile.

## [1.1.0] — 2026-11-14

- Transactions: annotations called from the same class are inert, a caught constraint violation leaves the transaction rollback-only, immutable `@OneToMany` collections fail on the second save, open-session-in-view hides another request's commit, and `LAZY` relations fail in `@Async` threads.
- New section "Filters that guard a path": undecoded request URIs, chunked bodies and burst tests for rate limits.
- Logging: check the runtime in `dependency:tree`; a generated `toString` leaks fields and an exception message can overflow a column.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention java-spring-standards and generalized: the organization's envelope, persistence and job-control references, its repository evidence and its Spanish-language rule for messages and logs were removed.
