# java-spring-standards 2.0.0

Gives generalized Java and Spring Boot rules for writing and reviewing backends: repository conventions first, current Java and Spring Boot defaults for new code second, and runtime traps that pass unit tests third. It needs no other skill.

Version 2.0.0 removes hard-coded house conventions (`ServiceImpl`, mandatory Log4j2, Lombok POJOs) in favor of matching the repository or using current framework defaults (Java `record` DTOs, plain constructor injection, Logback with native structured logging, RFC 9457 `ProblemDetail`, `RestClient`, Jackson 3, JSpecify, `open-in-view=false`, and virtual threads on JDK 24+). It also adds runtime traps for read requests (one read-only transaction per request, projections for lists, no repository call in a page loop) and for logging (no default inside Log4j2 `%X`, no HTTP bodies in any profile). Every 1.1.0 runtime trap stays intact, and the `description` is rewritten to match the generalized contract (major version).

Acquire the whole `java-spring-standards` directory from `Tacuchi/agent-skills` once the ref `skill/java-spring-standards/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
