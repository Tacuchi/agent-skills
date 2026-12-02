---
name: angular-standards
description: "Enforces Angular and TypeScript conventions and catches auth, reactivity and testing traps across standalone components, signals, control flow, zoneless change detection, HTTP/httpResource, functional interceptors, forms, routing/guards, styling and Vitest/TestBed specs. Use when writing or reviewing Angular or TypeScript frontend code, even if the user does not mention standards. Follows the repository's existing layout first, then current Angular defaults for new code. Not for stack-agnostic rules, version upgrades, or running test suites."
---

# angular-standards — Angular + TypeScript standards

## Purpose

Stack conventions for writing and reviewing Angular and TypeScript code. It contributes idiomatic Angular/TS rules and catches auth, reactivity and testing traps; it does not write the consumer's code.

## Order of authority

Apply rules in this order:

1. **The repository's existing pattern** — read `package.json`, the lockfile, `angular.json`, `tsconfig*`, and adjacent code before introducing a different layout, wrapper, form library or test runner.
2. **Current Angular defaults for new code** — on supported baselines, prefer standalone components, `inject()`, signals (`input()`, `output()`, `computed()`), built-in control flow (`@if`/`@for`/`@switch`), zoneless change detection, functional HTTP/interceptors/guards and Vitest.
3. **Runtime traps** — enforce the auth-interceptor, fail-closed RBAC, reactivity and AOT invariants below regardless of style.

## Knowledge

### Version and toolchain baseline

- Read `package.json`, the lockfile, `angular.json` and `tsconfig*` before choosing Angular APIs. Resolve Angular core/CLI, Node.js, TypeScript, RxJS, the package manager and configured builders.
- For ordinary work, those declared versions are the compatibility baseline. Use only APIs available on that baseline; never downgrade or upgrade it incidentally.
- For a new project or explicit migration, choose a supported Angular line, a compatible Node.js LTS and the official TypeScript/RxJS ranges (the `version-evolution` skill covers target selection if available).
- Keep Angular core and CLI on the same major. Upgrade one major at a time with `ng update`, pin the result and regenerate the lockfile.
- Treat existing code patterns as compatibility history, not as limits on newer supported Angular versions.

### Architecture and HTTP boundaries

- **Follow the repository's existing layout** — organize by feature area per the official Angular Style Guide in new projects, or preserve an existing layered layout (such as `@data/` + `@presentation/`) when the repository already uses it. Avoid overly generic dump files (`utils.ts`, `helpers.ts`, `common.ts`) in new code.
- **Keep HTTP inside data services, never in components.** If the repository already uses a shared HTTP wrapper service and query/payload helpers, inject and follow them; in new code, encapsulate `HttpClient` or `httpResource()` inside dedicated feature/data services.
- **Never hardcode environment hosts or URLs inline.** Build request URLs from environment or runtime configuration (with any API version segment the backend expects).
- **A new environment key ships a real value in every environment file the release builds.** An empty string compiles and passes every test run against another environment's file; in production the calls resolve against the hosting origin and fail only there. An empty placeholder in the production file blocks the release, and the route behind the value must exist.
- On baselines supporting `httpResource()`, prefer `httpResource()` inside data services for reactive signal-based reads (it builds on `HttpClient` and runs through configured interceptors) and `HttpClient` for mutations.

### Dependency injection

- Services use `@Injectable({ providedIn: 'root' })` for tree-shakable singletons.
- **Prefer `inject()`** for new code on supported baselines (the current Angular Style Guide default, working cleanly with signals, `DestroyRef`, and functional guards/interceptors). Preserve constructor injection when extending existing classes or older baselines that require it.

### Components, templates, routing and guards

- **Standalone by default**: on Angular v19+, components are standalone by default (no `standalone: true` boilerplate needed) and are imported directly in `imports`. In an existing NgModule feature, preserve its module + routing module unless the task explicitly includes migration; migrate NgModules only as explicit, feature-sized increments.
- **Signals and zoneless**:
  - On signal-capable baselines, prefer signal `input()` / `input.required()`, `output()`, `model()`, and `computed()` over `@Input()` + getter-derived state. Getters defeat fine-grained signal tracking and break under zoneless change detection.
  - **Zoneless is the default in Angular v21+** (and enabled via `provideZonelessChangeDetection()` in v20). Keep view updates driven by signals, template events, or async bindings rather than relying on `zone.js` monkey-patching.
- **Built-in control flow**: on v17+ baselines, use `@if` / `@else`, `@for (...; track ...)` / `@empty`, and `@switch` instead of legacy `*ngIf` / `*ngFor` / `*ngSwitch`.
- **Component metadata and naming**: prefer singular `styleUrl` (v17+) over `styleUrls` for single stylesheets. Follow the repository's file-naming convention (current Angular Style Guide uses hyphenated names such as `user-profile.ts` / `user-profile.html` / `user-profile.scss`; older codebases use `.component.ts` / `.service.ts`).
- **Smart/presentational**: keep page components as thin orchestrators and UI pieces in shared components driven by inputs/outputs. Flag fat smart components (e.g., 400+ lines injecting 10+ services) and propose extraction.
- **A custom `PreloadingStrategy` catches its own errors.** The router's preloader adds no `catchError` around a strategy (the built-in `PreloadAllModules` adds one): wrap the `load()` call in `catchError(() => of(null))`, or one failed chunk ends preloading for the rest of the session. Skip preloading when `navigator.connection?.saveData` is `true`.
- **Routing and guards**: lazy-load routes using the syntax supported by the installed version; include a wildcard `'**'` fallback. Prefer functional guards (`CanActivateFn`/`CanMatchFn` with `inject()`) on supported baselines; preserve class-based guards where required. Post-login navigation is permission-driven (default-deny RBAC).
- **An empty permission set renders an empty menu.** Never fall back to showing every item (or a default route) because the permissions came back empty — that turns a backend failure into an access grant. Surface the empty state.

### Forms

- Follow the repository's form pattern:
  - **Signal Forms** (`@angular/forms/signals`: `form`, `FormField`, schema validators) for new signal-first forms on baselines that ship it.
  - **Reactive Forms** (`ReactiveFormsModule` + `FormBuilder`/`FormGroup`/`Validators`) where established or preferred by the repository.
- For reactive forms:
  - Clean up `valueChanges` with `takeUntilDestroyed(destroyRef)` when supported; otherwise use the repository's existing teardown pattern without adding a compatibility shim.
  - Dependent combos: subscribe to the parent's `valueChanges` and reset/patch the children.
  - On edit, preload with `patchValue({...}, { emitEvent: false })` to avoid firing the `valueChanges` chain.
- Use `[(ngModel)]` only in simple or legacy template-driven views.
- **Each `<input>` declares the keyboard of its data**: a digits-only identifier `type="text" inputmode="numeric"`, an amount `inputmode="decimal"`, a phone `type="tel"`, an email `type="email"`; free text stays `text`.
- **Never `type="number"` for an identifier** (a document number, a postal code, an account): it is meant for quantities, and Angular's number accessor hands the form a `parseFloat` result, so leading zeros are lost. Changing an existing `type="number"` field to `text` turns its value from a number into a string, which is a payload change, not markup: keep the type and add the `inputmode`, or change the contract on purpose.

### State

- Do not add NgRx/Akita unless the problem justifies that dependency and the team accepts it.
- On signal-capable baselines, prefer a light signal store for local or feature state: private writable `signal()`, readonly `computed()` selectors, `asReadonly()` exposure, and a co-located state interface.
- On older baselines, follow the existing RxJS state pattern. Migrate `BehaviorSubject` services to signals only in an explicit, tested modernization increment.
- **Reference data is fetched once and shared.** A catalog that several components or dialogs need is cached in its `providedIn: 'root'` service (`shareReplay({ bufferSize: 1, refCount: false })` plus an expiry, or a signal the service owns), never requested again each time a dialog opens. A failed response is not cached: clear the cache on an error and on a business failure in the body, so the next call retries.

### A query that runs again: the latest wins

- A request that re-runs while the previous one may still be in flight (filters, search, paging, refresh) cancels it first: `switchMap` from a trigger, or one `Subscription` field per query with `unsubscribe()` before subscribing again. Unsubscribing from an `HttpClient` observable aborts the request; without it an older, slower response overwrites newer state.
- Unsubscribe first, then raise the loading flag, then subscribe: the cancelled request's `finalize` runs on unsubscribe and would lower the new request's flag.
- `takeUntilDestroyed` or a subscription bag cancels only on destroy; it does not cover a query that runs again.

### Strict typing

- With `strict` + `strictTemplates` active in `tsconfig`, discipline is the gap. **Avoid `any`** (use the concrete type or `unknown`); type HTTP boundaries generically instead of `Observable<any>`. Avoid `!` (non-null assertion) without justification.

### Centralized error handling (never silence)

- Keep session/header injection (Bearer token, per-request identity headers, pre-auth skip) in a separate interceptor from error/auth-refresh handling.
- Surface user-visible errors through the repository's notification/toast service (such as Angular Material snackbar, a maintained notification library, or an existing toast service if the repository already uses one). Do not introduce `ngx-toastr` on new projects (`github.com/scttcper/ngx-toastr` is archived and read-only).
- Map auth failures according to the backend's HTTP contract: per RFC 9110, **401 Unauthorized** signals missing or expired credentials (trigger for silent refresh + replay of the cloned request) and **403 Forbidden** signals insufficient permissions (surface forbidden without logging out). If a legacy backend uses `403` to signal token expiry, document it explicitly and keep the replay guard below. Exclude login and refresh endpoints from the interceptor.
- **The logout belongs to the refresh, not to the replay.** Put the `catchError` that logs out on the refresh call, before the `switchMap` that replays. Placed after it, a `403` for a missing permission, a `500`, or a network drop on the replayed request logs out a valid session.

  ```ts
  // Functional HttpInterceptorFn (use next.handle(retried) on legacy class interceptors)
  refreshToken$().pipe(
    catchError((error) => { logout(); return throwError(() => error); }),
    switchMap(() => next(retried)),
  );
  ```

- **When the session cannot be refreshed, end it for real**: clear the stored token and navigate to the app's own login route. A redirect to a route the app does not define falls into the wildcard and shows the not-found page.
- **Make logout idempotent**: parallel requests (`forkJoin`) can each receive the auth rejection.
- **Detect the rejection by `HttpErrorResponse.status`**, not only by the body: a gateway can answer `401`/`403` with HTML or plain text.
- **Stop polling (`timer`/`interval`) on `401`/`403`.** A poll whose `catchError` swallows the error keeps calling with a dead session.
- **Forbidden**: `catchError(() => of([]))` and leftover `console.log` of tokens or responses.
- **Guard nested error-body lookups** with optional chaining and a fallback (for example, `error?.error?.message ?? fallback`). Unguarded deep indexing blows up whenever a proxy or backend returns a different shape — fix it when touched.

### Styling, animations and UX feedback

- Detect the target's installed UI libraries, styling format (SCSS/CSS, Angular Material, Tailwind, Bootstrap) and shared component catalog before writing markup. **Reuse before creating**, respect per-component style budgets in `angular.json`, and avoid one-off inline styles. Follow Bootstrap partial overrides only when the repository already uses Bootstrap.
- For animations on Angular v20.2+, use native CSS transitions/keyframes and `animate.enter` / `animate.leave`; `@angular/animations` is deprecated as of v20.2.
- Modals: use the installed dialog library and the project's shared confirm dialog for destructive actions. `window.confirm()` is forbidden.
- UX feedback: one loading flag per query, set back to `false` on success and on error (or in `finalize`), and shown by the piece of the screen it fills rather than by a global overlay; deduplicate repeated error notifications through the notification service. Keep an existing global loading overlay only in screens not yet migrated.

### Naming and i18n

- Domain identifiers follow the project's established language; framework members keep their Angular names.
- Follow the repository's constant-file convention when present; avoid magic strings inline.
- In a single-locale app, do not introduce a translation layer (`@angular/localize`/`TranslateService`) unless asked.

### Lint and test (gaps to remediate, never emulate)

- Lint: if a repo has no ESLint, recommend an ESLint + Prettier baseline for it. Never propagate the absence.
- **Vitest** is the default test runner for new Angular CLI projects; Karma + Jasmine and Jest remain common on existing baselines. Use the runner configured by the target and treat sparse coverage as a gap.

**Mounting a screen component drags its whole injector chain.** A screen component injects a domain service, which injects HTTP and notification services — so a `TestBed` that provides only the component fails on a provider three hops away, and the error names the last link, not the missing provider. The two that account for most of it:

- Anything that reaches HTTP needs `provideHttpClient()` followed by `provideHttpClientTesting()` in `providers` (use deprecated `HttpClientTestingModule` only on legacy baselines that lack functional providers).
- Anything that reaches a notification/toast service needs that service stubbed or provided in `providers` (or the toast library's `forRoot()` only on legacy NgModule baselines).

**Isolate component logic cleanly and keep AOT in the loop.**

- Place standalone components in `TestBed.configureTestingModule({ imports: [DebtComponent], providers: [...] })` (use `declarations` only for legacy NgModule components).
- Avoid `NO_ERRORS_SCHEMA`: it hides missing standalone imports and real template errors. To test pure component logic without mounting heavy child trees, test the logic/service directly or override the template explicitly in an isolated spec:

```ts
TestBed.configureTestingModule({ imports: [DebtComponent], providers: [/* stubs */] })
  .overrideComponent(DebtComponent, { set: { template: '' } });
```

- **An emptied template leaves the template untested.** With `set: { template: '' }` the real template is never compiled, so a rewrite of the HTML has no test behind it. Before changing a template, search its specs for `overrideComponent`; when it appears, add a spec that renders the real template with the imports it uses.
- Keep the **AOT build** as the companion check: template overrides and JIT-compiled unit specs do not substitute for full template type-checking and AOT compilation, so a template the AOT build rejects can pass the unit suite and break the branch.

### Adjacent skills (optional)

- Stack-agnostic principles, DRY and FE-BE rules: the `coding-standards` skill, if available.
- Angular/Node/TypeScript upgrades, LTS or EOL migration: the `version-evolution` skill, if available.
- Test levels, runners and naming: the `software-testing` skill, if available.
- Prose rules for UI copy: the `technical-writing` skill, if available.

## Output

Rules to apply when implementing or reviewing Angular/TS. It generates no files and runs no runners. On detecting a violation (direct `HttpClient` in components, hardcoded env URL, `catchError(() => of([]))`, unguarded error-body indexing, logout placed after replay `switchMap`, empty-permission fallback, fat smart component, `any` at the HTTP boundary), flag it and propose the idiomatic fix; the consumer decides and writes the change.
