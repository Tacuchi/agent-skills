# Java (Maven / Gradle)

Read when the repository has `mvnw` or `gradlew`.

## Spring Boot (Maven)

| Level | Typical scope | Command |
|---|---|---|
| a) Unit | configured Java test engine + mocking library | `./mvnw test -Dtest=ClassTest` |
| b) Integration | configured controller/API test support | `./mvnw test` |
| c) Full | configured full-context/integration suites | `./mvnw verify` |

> Windows: `mvnw.cmd` instead of `./mvnw`.

## Spring Boot (Gradle)

| Level | Command |
|---|---|
| a) Unit | `./gradlew <declared-unit-task> --tests ClassTest` when that task supports filtering |
| b) Integration | `./gradlew <declared-integration-task>` |
| c) Full | `./gradlew <declared-verification-task>` |

Resolve the placeholders from tasks registered by the target build. `test`, `integrationTest` and
`check` are common examples, not guaranteed task names.

## Naming

Class `[Target]Test.java`, method `[method]_[scenario]_[result]`. Arrange-Act-Assert structure. `@Mock` for collaborators, `@InjectMocks` for the SUT.

```java
@Test
void active_cronInactive_throwsException() {
    // Arrange
    var parameter = new ParameterDTO(/* ... inactive status ... */);
    when(parameterService.findByAppCode(APP, PRM_CRON))
            .thenReturn(parameter);
    // Act + Assert
    assertThrows(BusinessException.class,
            () -> validateCronService.active(PRM_CRON));
}
```

> Note: existing code may use ad-hoc names (`testActive_CronActive`); prefer the `[method]_[scenario]_[result]` pattern for new cases.

## TestBuilder pattern (Java)

Build reusable fixtures without coupling tests to the production constructor. Useful with entities/DTOs that carry audit or status fields:

```java
public class RequestTestBuilder {
    private Integer status = 1;           // 1 = active (soft status)
    private String document = "12345678";

    public static RequestTestBuilder builder() { return new RequestTestBuilder(); }

    public RequestTestBuilder document(String v) { this.document = v; return this; }
    public RequestTestBuilder status(Integer v)  { this.status = v;   return this; }

    public Request build() {
        var r = new Request();
        r.setDocument(document);
        r.setStatus(status);
        return r;
    }
}
```
