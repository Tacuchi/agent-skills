# version-evolution changelog

## [1.1.0] — 2026-12-02

- Delivery wording is no longer tied to one fleet: the CI runner or agent and its own runtime (a Jenkins controller JDK, a GitHub Actions runner's Node) replace the Jenkins and Kubernetes rows.
- Mechanical migration steps prefer a vendor or maintained codemod with a reviewed diff: `ng update`, OpenRewrite recipes for Java/Spring, and Renovate or Dependabot to keep pins current.
- Java 25 + Spring Boot 4 traps: the classic starters and the Jackson 2 module are named as temporary bridges, and the Spring Cloud train note no longer pins a patch release.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention version-evolution and generalized: company and fleet references, the Spanish trigger keywords and the name of the source service were removed.
