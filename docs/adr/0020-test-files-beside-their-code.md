# 0020. Test files beside their code

- Status: Proposed
- Date: 2026-11-30
- Note: in a feature package, integration tests for its routes go in a `tests.integration/` folder instead ([ADR 0026](0026-feature-packages-own-their-routes.md), proposed). This record still applies to unit tests.

## Context and problem statement

Tests sat in a `tests/` folder in each package. We prefer a test to sit beside the file that it tests. Most packages export every file directly in `src/` as `./*`, so a test moved there can also be imported by other packages.

## Considered options

1. A separate `tests/` folder in each package.
2. A separate test file beside each file that it tests.
3. [Tests inside the source file](https://vitest.dev/guide/in-source). Not discussed, listed for comparison.

## Decision outcome

Option 2, because it is our preference: a test is easy to find, and a missing one is easier to notice. No source read requires one place. [Vitest](https://vitest.dev/config/include) finds test files in any folder by default, and [Next.js](https://nextjs.org/docs/app/getting-started/project-structure) allows keeping project files together, without discussing tests.

- Name a test after its file, such as `trip.test.ts` beside `trip.ts`. Use `.test.ts` or `.test.tsx`, not `.spec`.
- Never import a test file. Package exports do not block it. We chose not to add [`"./*.test": null`](https://nodejs.org/api/packages.html) to each package that exports `./*`: a test file exports nothing to use, and the line would have to be kept in each of those packages and in the generator. It also did not block every import. For `components`, `hooks`, and `utils`, `tsconfig.json` `paths` entries skip `exports`, and a Next.js build and the app's type check accepted a test import.
- Keep test helpers inside a test file. Sharing them between files needs a rule first, as a helper file in `src/` would be exported.

Why the other options were rejected:

- A `tests/` folder: it keeps tests out of exports, but apart from their code.
- Tests inside the source file: they make source files longer, and the build has to be set up to remove them.

## Consequences

### Positive

- A test is beside its code, and imports it with a short path.

### Negative

- Source folders hold more files.
- Other packages can import a test file, which would load test code where it does not belong. Only the rule and review prevent it.
- Nothing checks that a test is not named `.spec`.
- Tools that scan `src/`, such as Tailwind, also read test files.
