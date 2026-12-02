# Angular

Read when the repository has `angular.json`.

## Commands per level

| Level | Typical scope | Command |
|---|---|---|
| a) Unit | configured Angular unit runner | the repository's `test` script with its supported non-watch flag |
| b) Integration | configured Angular component test support | the repository's `test` script with its supported non-watch flag |
| c) Full | configured browser/e2e runner, if present | the repository's e2e script |

Karma/Jasmine, Jest, Vitest, Cypress and Playwright are examples found in different generations,
not defaults to install. Use only the runner and flags supported by the selected Angular builder.

## Naming

File `[name].spec.ts`, `describe` / `it` blocks. `TestBed` for components; `it` messages describe the behavior, not the implementation.

```typescript
describe('AuthService', () => {
  it('should return a token on login', () => {
    // Arrange / Act / Assert
  });
});
```
