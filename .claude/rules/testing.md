---
paths:
  - "**/*.{test,spec}.{ts,tsx}"
  - "**/vitest.config.ts"
  - "packages/vitest-config/**"
---

# Testing

## Running tests

| Command                          | Use                                          |
| -------------------------------- | -------------------------------------------- |
| `pnpm test`                      | All tests, through Turborepo                 |
| `pnpm --filter <workspace> test` | One workspace                                |
| `pnpm test:projects`             | Vitest projects mode (add `:watch` to watch) |
| `pnpm report`                    | Merged coverage report                       |

`@waypoint/vitest-config` must be built before `test:projects` or a single-workspace run: `pnpm --filter @waypoint/vitest-config build`. `pnpm test` builds it for you.

## Current state

`packages/components`, `packages/contracts`, `packages/mocks`, `packages/providers`, `packages/test-utils`, and `packages/utils` have unit tests. `packages/trips` has integration tests for `/trips`. `apps/web` also has a `test` script, and it passes with no tests. Testing Library (`@testing-library/react`) is installed in `packages/test-utils`. axe is not installed, so ask before adding it.

## Testing React

- Use Testing Library, and find elements by role and accessible name, as people and screen readers do.
- List `@waypoint/test-utils/react-setup` in the workspace's `setupFiles`. It clears what each test rendered, which Testing Library does by itself only with Vitest globals on. See the [test-utils README](../../packages/test-utils/README.md).

## Integration tests for routes ([ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed)

A feature package tests its routes, not its components one by one, from a `tests.integration/` folder beside `src/`, such as `packages/trips/tests.integration/trips.test.tsx`.

- Render the route files themselves: `render(await Page())` for an async page. Wrap it in a small error boundary to test what reaches the app's `error.tsx`.
- Use the real mock providers. Call `setMockProviders({ latencyMs: 0 })` from `@waypoint/providers/set-mock-providers` before each test, and pass `errors`, such as from `errorsForScenarios`, to make calls fail.
- Mock only the Next.js runtime that has no request in a test, such as `useSearchParams` from `next/navigation` and `connection` from `next/server`, and `today` from `@waypoint/providers/today`, so that statuses do not change over time.
- Server Actions run as plain functions, so a Client Component that calls one loads real mock data. Wait for it with `findBy` queries.
- Add `tests.integration` to the package's `tsconfig.json` `include`.

## Where unit tests go ([ADR 0020](../../docs/adr/0020-test-files-beside-their-code.md), proposed)

- Put a unit test beside the file it tests, such as `src/trip.test.ts` beside `src/trip.ts`. Feature packages use integration tests instead, as above.
- Name it `.test.ts` or `.test.tsx`, not `.spec`.
- Never import a test file. A package that exports `./*` exports its tests too, and nothing blocks the import.
- Keep helpers inside a test file. Put a helper that tests in several workspaces need in `packages/test-utils`, not in another package's `src/`, which is exported with its code.

## Adding tests to a package

`pnpm gen package` can set this up for a new package. For an existing one:

1. Add a `vitest.config.ts`. For React or DOM code, use the jsdom config:

   ```ts
   import { uiConfig } from "@waypoint/vitest-config/ui";

   export default uiConfig;
   ```

   For other code, use `baseConfig` from `@waypoint/vitest-config/base`.
2. Add a `test` script, plus `vitest`, `@vitest/coverage-istanbul`, and `@waypoint/vitest-config` as dev dependencies.
3. Add `<package name>#test` to the `merge-blob-reports` dependencies in [packages/vitest-config/turbo.json](../../packages/vitest-config/turbo.json). Without this, the merge task does not depend on those tests, so `turbo run report` on its own does not run them first.

## Writing tests

- Import `test`, `expect`, and other helpers from `vitest`. Not every config enables globals.
- Test each package in its own workspace, without running the web app.
- Unit tests cover the parts. Integration tests cover them working together, using mock providers for external data.
- Test behavior that people or callers can observe, not implementation details.
- In packages, mock Next.js APIs where needed, especially navigation hooks. Keep async Server Components thin and test the components that receive their data as props.
- For anything that loads data, cover loading, empty, error, and success.
- Mock providers add latency, and fail only the calls listed in `errors`. In tests, set `latencyMs` to 0 unless the delay is what you check.
- Use call counters to prove cache hits.
- Package tests do not show that the app is wired correctly. Say what still needs checking in the app.
- A bug fix includes a test that fails without the fix.
- Do not skip, delete, or weaken a failing test to get a pass.
