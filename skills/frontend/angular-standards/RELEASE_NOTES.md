# angular-standards 2.0.0

Gives generalized Angular and TypeScript rules for writing and reviewing frontends: repository conventions first, current Angular defaults for new code second, and auth, reactivity and testing traps third. It needs no other skill.

Version 2.0.0 removes hard-coded house conventions (`@data/@presentation`, bespoke `Utils/` wrappers, archived `ngx-toastr`, NgModule-era test setup) in favor of matching the repository or using current Angular defaults (standalone components, `inject()`, signal inputs/outputs/`computed()`, built-in control flow, zoneless change detection on v21+, `httpResource()`, Signal Forms, functional interceptors, CSS `animate.enter`/`animate.leave`, Vitest, and `provideHttpClientTesting()`). It also adds traps for queries that run again, shared reference data, per-query loading flags, input keyboards and identifiers, environment keys, ending an unrefreshable session, custom preloading strategies and emptied test templates. Every 1.1.0 auth-interceptor, RBAC, injector-chain and AOT trap stays intact, and the `description` is rewritten to match the generalized contract (major version).

Acquire the whole `angular-standards` directory from `Tacuchi/agent-skills` once the ref `skill/angular-standards/v2.0.0` exists.

Owner: Tacuchi. License: MIT, in the `LICENSE` file of this directory. The ref and its remote publication are created after this change.
