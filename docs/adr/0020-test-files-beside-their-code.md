# 0020. Test files beside their code

- Status: Proposed
- Date: 2026-11-30

## Context and problem statement

Tests sat in a `tests/` folder in each package. We prefer a test to sit beside the file that it tests. Most packages export every file directly in `src/` as `./*`, so a test moved there could also be imported by other packages.

## Considered options

1. A separate `tests/` folder in each package.
2. A separate test file beside each file that it tests.
3. [Tests inside the source file](https://vitest.dev/guide/in-source). Not discussed, listed for comparison.

## Decision outcome

Option 2, because it is our preference: a test is easy to find, and a missing one is easier to notice. No source read requires one place. [Vitest](https://vitest.dev/config/include) finds test files in any folder by default, and [Next.js](https://nextjs.org/docs/app/getting-started/project-structure) allows keeping project files together, without discussing tests.

- Name a test after its file, such as `id.test.ts` beside `id.ts`. Use `.test.ts` or `.test.tsx`, not `.spec`.
- A package that exports `./*` also has `"./*.test": null`, so that its tests cannot be imported. Node.js documents [`null` for leaving out exports](https://nodejs.org/api/packages.html), though not with this pattern. It was tried with Node.js 26, TypeScript, and a Next.js build.
- The package generator adds that line.
- Keep test helpers inside a test file. Sharing them between files needs a rule first, as a helper file in `src/` would be exported.

Why the other options were rejected:

- A `tests/` folder: it keeps tests out of exports without a rule, but apart from their code.
- Tests inside the source file: they make source files longer, and the build has to be set up to remove them.

## Consequences

### Positive

- A test is beside its code, and imports it with a short path.

### Negative

- Source folders hold more files.
- The block does not yet work everywhere for `components`, `hooks`, and `utils`. Some `tsconfig.json` files, including the app's, have `paths` entries that point at their `src/` folders and skip `exports`. A Next.js build and the app's type check accepted a test import from each.
- Nothing checks that a package keeps `"./*.test": null`, or that a test is not named `.spec`.
- The export rule covers only names ending in `.test`.
- Tools that scan `src/`, such as Tailwind, also read test files.
