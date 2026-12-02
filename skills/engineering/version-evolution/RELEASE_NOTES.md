# version-evolution 1.1.0

Guides the selection and incremental upgrade of language, framework and toolchain versions: it separates the current baseline from the target, prefers supported GA and LTS lines, checks compatibility and deployment capacity and pins the result. The `references/` directory records Java 25 and Spring Boot 4 migration traps. It needs no other skill; the skills it mentions are optional.

Version 1.1.0 describes delivery capacity in terms of any CI runner and its own runtime, recommends codemods (`ng update`, OpenRewrite, Renovate or Dependabot) for mechanical steps, and names the Spring Boot 4 classic starters and Jackson 2 module as temporary bridges.

Acquire the whole `version-evolution` directory from `Tacuchi/agent-skills` once the ref `skill/version-evolution/v1.1.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
