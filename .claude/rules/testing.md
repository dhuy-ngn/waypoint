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

`@repo/vitest-config` must be built before `test:projects` or a single-workspace run: `pnpm --filter @repo/vitest-config build`. `pnpm test` builds it for you.

## Current state

`packages/contracts` and `packages/mocks` have tests. `apps/web` also has a `test` script, and it passes with no tests. Testing Library and axe are not installed, so ask before adding them.

## Where tests go ([ADR 0020](../../docs/adr/0020-test-files-beside-their-code.md), proposed)

- Put a test beside the file it tests, such as `src/id.test.ts` beside `src/id.ts`.
- Name it `.test.ts` or `.test.tsx`, not `.spec`.
- A package that exports `./*` keeps `"./*.test": null` in `exports`, so that its tests cannot be imported. `tsconfig.json` `paths` entries skip `exports`, so for `components`, `hooks`, and `utils` this does not yet work everywhere. Never import a test.
- Keep helpers inside a test file. Ask before adding a helper file that tests share, as `src/` files are exported.

## Adding tests to a package

`pnpm gen package` can set this up for a new package. For an existing one:

1. Add a `vitest.config.ts`. For React or DOM code, use the jsdom config:

   ```ts
   import { uiConfig } from "@repo/vitest-config/ui";

   export default uiConfig;
   ```

   For other code, use `baseConfig` from `@repo/vitest-config/base`.
2. Add a `test` script, plus `vitest`, `@vitest/coverage-istanbul`, and `@repo/vitest-config` as dev dependencies.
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
