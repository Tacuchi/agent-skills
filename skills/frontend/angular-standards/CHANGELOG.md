# angular-standards changelog

## [2.0.0] — 2026-12-02

- **Breaking (`description` changed)**: rewrote the description to front-load modern Angular/TS capability and triggers (standalone, signals, control flow, zoneless, `httpResource`, functional interceptors, Vitest/TestBed), dropped the unenforceable "keep applying it across the session" phrase and house-specific names (`@data/@presentation`, `ngx-toastr`), and moved cross-skill pointers into the body.
- Established an explicit order of authority: repository's existing pattern first, current Angular defaults for new code second, runtime traps third.
- Generalized house conventions: `@data/@presentation` folders, shared HTTP wrapper / `Utils/` helpers, Bootstrap partial overrides, and `ngx-toastr` (archived upstream) are no longer mandatory rules; follow them only when the repository already uses them.
- Updated Angular defaults: implicit standalone components, `inject()`, signal `input()`/`output()`/`model()`/`computed()`, built-in control flow (`@if`/`@for`/`@switch`), zoneless change detection (default in Angular v21+), `httpResource()`, Signal Forms (`@angular/forms/signals`), singular `styleUrl`, CSS + `animate.enter`/`animate.leave` (noting `@angular/animations` is deprecated as of v20.2), functional `HttpInterceptorFn` (`next(retried)`), Vitest default runner, and `provideHttpClient()` + `provideHttpClientTesting()` (noting `HttpClientTestingModule` is deprecated).
- Updated auth-interceptor status semantics to align with RFC 9110 (`401` expired credentials → refresh + replay; `403` insufficient permissions → no logout, while still documenting legacy 403-expiry backends).
- New runtime traps: a query that runs again cancels the previous one (`switchMap` or one `Subscription` per query; unsubscribe, then raise the loading flag, then subscribe), reference data fetched once and shared with an expiry and no cached failure, one loading flag per query instead of a global overlay, the keyboard of each input (`inputmode`, `type`) and never `type="number"` for an identifier, a new environment key with a real value in every environment file, a session that cannot be refreshed ends for real on the app's own login route, a custom `PreloadingStrategy` catches its own errors, and an emptied test template leaves the template untested.
- Preserved every 1.1.0 runtime trap (refresh-vs-replay `catchError`, idempotent logout, status-based rejection detection, stopping polling on 401/403, empty-permission fail-closed menu, transitive injector chain and AOT companion check).

## [1.1.0] — 2026-11-14

- Error handling: the `catchError` that logs out belongs to the refresh call, not to the replayed request; logout is idempotent; a rejection is detected by its status; polling stops on 401/403.

## [1.0.0] — 2026-09-29

- First public version, copied from the author's own convention angular-standards and generalized: the organization's repositories, its HTTP wrapper and envelope names, its platform references and its Spanish-first naming and toast rules were removed.
