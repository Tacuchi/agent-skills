---
name: java-spring-standards
description: "Enforces Java and Spring Boot conventions and guards against runtime traps in controllers, services, repositories, JPA entities, DTOs, transactions, path filters, async executors, Bean Validation, exception handling and logging. Use when writing or reviewing Java, Spring Boot, Spring MVC or Spring Data code, even if the user does not mention standards. Follows the repository's existing patterns first, then current framework defaults for new code. Not for SQL scripts, secrets/CORS audits, or JDK/Spring version upgrades."
---

# java-spring-standards — Java / Spring Boot standards

## Purpose

Idiomatic Java and Spring Boot rules for **implementing or reviewing** backends. It contributes layering, injection, transaction, filter, async, validation, error-handling and logging rules; the consumer writes the code.

## Order of authority

Apply rules in this order:

1. **The repository's existing pattern** — read the effective Maven/Gradle model, wrapper, Java toolchain, and adjacent code before introducing a different layout, logging backend, DTO style or dependency.
2. **Current framework defaults for new code** — when starting a new module or project on the declared baseline, prefer current Java and Spring defaults over legacy house conventions.
3. **Runtime traps** — enforce the transaction, proxy, filter, async-pool and logging invariants below regardless of style; they catch failures that pass unit tests.

## Knowledge

### Version-aware implementation

- Read the effective Maven/Gradle model, wrapper and Java toolchain before choosing APIs or imports.
- For ordinary work, the repository's declared Java and Spring Boot versions are the compatibility baseline. Preserve them and never introduce APIs from a newer line incidentally.
- For a new project or explicit upgrade, prefer a supported Java LTS and a supported Spring Boot line compatible with Spring Cloud, third-party libraries, build images and the production runtime (the `version-evolution` skill covers target selection if available).
- Use the namespace required by the selected Spring generation for Jakarta EE APIs (`javax.persistence`, `javax.validation`, `javax.servlet` on legacy lines; `jakarta.*` on current lines). Do not globally replace Java SE namespaces such as `javax.crypto`, `javax.sql` or `javax.xml`. Avoid mixing two generations of the same Jakarta EE API unless a documented bridge requires it.
- On Spring Boot 4.x / Spring Framework 7.x baselines:
  - Prefer `RestClient` for synchronous HTTP calls (`RestTemplate` is `@Deprecated(since = "7.1", forRemoval = true)` in Spring Framework 7.1).
  - Jackson 3 (`tools.jackson.databind`, `JsonMapper`) is the default JSON library while Jackson annotations stay in `com.fasterxml.jackson.annotation.*`.
  - Use JSpecify (`org.jspecify.annotations`) for null-safety annotations.
- Treat existing patterns in a codebase as compatibility context, not as a version ceiling.

### Layering and dependency injection

- **Thin controllers**: map HTTP requests, trigger validation, delegate to services and shape responses; keep business logic out of controllers.
- **Follow the repository's service convention**: add a `Service` interface + `ServiceImpl` only when the repository already follows that pattern or multiple implementations exist; do not add a 1:1 interface for a single implementation in new code without a reason.
- **Constructor injection only** over `private final` fields — plain Java constructors by default, or Lombok `@RequiredArgsConstructor` when Lombok is already in the project's build. Never use field `@Autowired`.

```java
@Service
public class TaskHistoryService {
    private final TaskHistoryRepository repository;

    public TaskHistoryService(TaskHistoryRepository repository) {
        this.repository = repository;
    }
}
```

### Transactions and JPA

- `@Transactional(readOnly = true)` on reads; `@Transactional` wrapping multi-step writes.
- **One read-only transaction per read request**, on the service method. Without it each inherited `CrudRepository` call runs its own transaction (Spring Data applies one per method), so each one borrows and returns a pooled connection: a request with ten reads pays ten pool waits, and a burst against a small pool queues for seconds.
- **List reads return projections.** A to-one association left eager (the default for `@ManyToOne` and `@OneToOne` through Jakarta Persistence 3.2) loads one more query per row of a list; select the columns the response needs with an interface or DTO projection instead of loading entities.
- **No repository call inside a loop over a page.** Fetch the detail for all the page's ids in one query and join it in memory.
- **Consistent import**: use `org.springframework.transaction.annotation.Transactional` (avoid mixing `javax`/`jakarta` — a common source of drift).
- Anti-pattern to avoid: a multi-step write without `@Transactional`.
- **Annotations work through the proxy.** `@Transactional`, `@Cacheable` and `@Async` on a method called from its own class (`this.method()`, also inside a lambda) are inert. Before relying on "this is cached" or "this is transactional", find the callers; when they are internal, move the method to another bean.
- **A caught constraint violation does not save the transaction.** The persistence context has already marked it rollback-only, and the commit fails with `UnexpectedRollbackException`. Check before inserting instead of catching the unique-index error, and raise a business rejection as an exception the advice maps, never as a `200` with a failure flag.
- A `@OneToMany` collection assigned with `List.of` or `Collections.singletonList` fails on the second save, because the merge clears an immutable list: use `new ArrayList<>()`.
- **Disable open-session-in-view on REST APIs** (`spring.jpa.open-in-view=false`) so persistence contexts close with the service transaction. When OSIV remains enabled on an existing app, `findById` returns the entity cached in the request and does not see what another request committed: read again with a scalar query when freshness matters.
- An `@Async` thread with no transaction that touches a `LAZY` relation throws `LazyInitializationException`. No test without a Spring context sees it; a run against a real database does.

### Filters that guard a path

- A servlet filter that compares `request.getRequestURI()` with a route can be bypassed with `%2D` or `;x=1`: that string arrives undecoded and with its matrix parameters, while Spring decodes and strips both before choosing the handler. Use a `HandlerInterceptor` or compare the parsed request path (`ServletRequestPathUtils.getParsedRequestPath(request)`), and test both variants.
- With chunked transfer `getContentLengthLong()` is `-1`: a size limit that trusts it checks nothing.
- Test a rate limit with a concurrent burst; a sequential loop may never trip it.

### Async executors (`@Async`) and virtual threads

- **One named executor per workload**, qualified at the call site (`@Async("reportExecutor")`). A configuration class that implements `AsyncConfigurer` turns its executor into the **default for every `@Async` in the service**, so one workload holding threads for hours starves every other one that arrives later.
- **`ThreadPoolTaskExecutor` grows past `corePoolSize` only once the queue is full.** A generous `queueCapacity` therefore makes `maxPoolSize` unreachable: `core 2 / max 5 / queue 100` has an effective ceiling of **2** concurrent tasks and the third waits in the queue with no signal anywhere. Size the queue for the workload — short tasks tolerate one; work measured in minutes wants `core == max` with a queue of `0`, so the rejection is visible.
- **Keep `CallerRunsPolicy` away from long work.** On rejection the task runs on the **caller's** thread, which for an HTTP-triggered job is a Tomcat request thread held for the whole run. Reserve it for short bursts where backpressure on the caller is acceptable; for a job measured in minutes or hours prefer `AbortPolicy` and answer the caller that there is no capacity.
- **Virtual threads for blocking I/O**: on JDK 24+ (where JEP 491 removes `synchronized` carrier-thread pinning) with Spring Boot (`spring.threads.virtual.enabled=true`), virtual threads avoid thread-pool starvation on blocking I/O; keep bounded executors or explicit semaphores when downstream concurrency must be capped.
- A job a user starts and then needs to pause, cancel or resume needs more than a pool: give it an explicit job-control contract — persisted job state, cooperative checkpoints the worker polls, endpoints to pause, cancel and resume, a lease that makes relaunching the job safe, and work split into claimed slices so no unit is processed twice.

### Validation (Bean Validation)

- `@Valid @RequestBody` on **every** endpoint receiving a payload.
- `@NotNull`/`@NotBlank`/`@Size`/`@Pattern` with explicit messages on the fields.
- Cascade into nested payloads with `@Valid` on the field (when a request envelope wraps the data, mark its `payload` field with `@NotNull @Valid`).
- Anti-pattern: declaring the validation starter and doing manual null-checks.

### Centralized error handling

- A single `@ControllerAdvice`/`@RestControllerAdvice` maps domain and framework exceptions to HTTP statuses and the project's error contract.
- For new Spring Boot 3+/4+ APIs, prefer Spring's built-in **RFC 9457 `ProblemDetail`** / `ErrorResponse` (`spring.mvc.problemdetails.enabled=true`) over inventing a bespoke error envelope. Match the repository's existing envelope when extending an established API.
- Flatten `MethodArgumentNotValidException` field errors (`FieldError.getField()` and `getDefaultMessage()`) into structured validation properties without leaking internals.
- **Required**: standardize per-method try/catch error responses toward the single advice.

### Error-handling anti-patterns (FORBIDDEN)

- Leaking internals to the client: `ex.getMessage()` or stack-trace frames in error responses.
- `e.printStackTrace()` or `System.out.println` in application code.
- A catch-all returning the raw exception text.
- A `204 NO_CONTENT` handler that still writes a body.
- **Correct**: return a safe generic message to the client; log the full stack trace only on the server.

### Logging

- **Follow the repository's SLF4J backend.** Logback (`spring-boot-starter-logging`) is Spring Boot's default. Use Log4j2 (`spring-boot-starter-log4j2`) only when the repository already configures it or explicitly requires it, excluding `spring-boot-starter-logging` on `spring-boot-starter` itself.
- On Spring Boot 3.4+/4.x, prefer native structured logging (`logging.structured.format.console` or `logging.structured.format.file` with `ecs`, `logstash`, or `gelf`) over custom JSON encoders unless bespoke fields are required.
- Use `LoggerFactory.getLogger(...)` by default, or Lombok `@Slf4j` when Lombok is already in the build. Use parameterized `{}` messages and MDC correlation (`traceId`). Never log secrets or PII.
- **Check the logging runtime in `dependency:tree`, not by the configuration file present.** A `log4j2.xml` on the classpath is never read when `spring-boot-starter-logging` is still pulled in transitively and `log4j-core` is absent: Logback is the one running.
- **Log4j2 has no default value inside `%X`.** `%X{traceId:-NA}` is Logback syntax; Log4j2 reads `traceId:-NA` as the key name and prints an empty value on every line. For a fallback in Log4j2 use `%equals`, as in `%equals{[%X{traceId}]}{[]}{[NA]}`. A test of the MDC filter checks the MDC, not the layout: confirm with one real log line.
- **No HTTP bodies in the log, in any profile.** A client wiretap or logging interceptor, or a `log.debug` of a request or response body, writes the password of a login and the tokens of a refresh, and a non-production profile at DEBUG still ships its lines to the shared log store. Log the path, the status, the `traceId` and the size, never the body.
- The generated `toString` of a `record` or a `@Data` DTO prints every field, credentials included: exclude sensitive fields before logging the object.
- `e.getMessage()` of a `DataIntegrityViolationException` carries the whole statement: bound it before storing it in a fixed-length column, or the insert of the error report fails too.

### DTOs

- **Follow the project** when extending an existing DTO family (for example, Lombok `@Getter/@Setter/@Builder` POJOs).
- For new immutable Request/Response DTOs and `@ConfigurationProperties` on Java 17+, prefer **Java `record`**. Migrate an existing DTO family only as an explicit, tested modernization increment.
- Never put Lombok `@Data` on JPA `@Entity` classes (`equals`/`hashCode`/`toString` break proxy identity and trigger lazy loads).
- Bridge external JSON keys to the project's field names with `@JsonProperty` or `@JsonSetter`.

### Adjacent skills (optional)

- Stack-agnostic principles and log severity semantics: the `coding-standards` skill, if available.
- SQL scripts and migrations: the `sql-authoring` skill, if available.
- Secrets, CORS, auth and PII: the `security-practices` skill, if available.
- JDK / Spring upgrades, LTS selection or EOL migration: the `version-evolution` skill, if available.
- Test levels, runners and naming: the `software-testing` skill, if available.

## Output

None of its own. The skill contributes rules; the consumer writes the Java code.
