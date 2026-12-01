---
paths:
  - "apps/**/*.{ts,tsx,js,mjs}"
  - "packages/**/*.{ts,tsx,js,mjs}"
  - "scripts/**/*.mjs"
---

# Code quality

## TypeScript

- Configs extend `@waypoint/typescript-config`, which enables `strict` and `noUncheckedIndexedAccess`. Do not weaken these settings.
- Handle the `undefined` case of indexed access. Do not hide it with `!`.
- Avoid `any`, unchecked `as` casts, and `@ts-ignore`. Parse unknown external data with a schema.

## Naming

- Name constants and error codes in `UPPER_SNAKE_CASE`, such as `INVALID_INPUT`. A constant here is a fixed value, such as a limit or a default.
- Say in a constant's name what its value is, such as `APP_NAME`. Also:
  - Start a limit with `MIN_` or `MAX_`, then say what it limits, such as `MAX_LATITUDE`.
  - Start a default with `DEFAULT_`.
  - End a regular expression with `_REGEX`, after what it matches, such as `COUNTRY_CODE_REGEX`.
  - End a duration with its unit, such as `_MS` or `_SECONDS`.
  - Use a plural noun for a list, such as `MOCK_DESTINATIONS`.
  - End an API's error definition with `_ERRORS`, such as `COMMON_ERRORS`.
- Do not rename constants in generated shadcn files.
- Name functions and variables in `camelCase`, including schemas such as `destinationSchema`.
- Do not make a schema constant that only renames another schema, including one of Zod's, such as `z.iso.date()`. Use it directly. A constant that adds or combines rules is fine.

## Linting and formatting

- Biome is the linter, using its recommended rules ([biome.json](../../biome.json)). Do not add ESLint or Prettier.
- Fix the cause of a lint error. If you must suppress one, use a `biome-ignore` comment that gives the reason.
- Biome also formats code, JSON, and Markdown, with two spaces, and double quotes in code. It sorts imports and exports too, and no other assist action is on. `pnpm lint` and CI fail on a file that is not formatted, or has unsorted ones. Fix both with `pnpm exec biome check --linter-enabled=false --write`.
- Biome lines up Markdown tables, so a longer cell can change every row. `markdown.parser.frontmatter` in `biome.json` keeps it from reformatting the settings at the top of a file.
- In VS Code, install the recommended Biome extension. The settings in `.vscode` make it format and sort imports on save.

## Imports and exports

- Import other packages by their public entry points, such as `@waypoint/utils/cn`. Do not reach into them with relative paths.
- Each file directly in `src/` is an entry point in `components`, `hooks`, and `utils`. `components` exports only `.tsx` files, while `hooks` and `utils` export only `.ts` files.
- Never import a test file. Package exports do not block it.
- Do not add `index.ts` or `index.tsx` files, including barrel files. Name each file for what it contains.
- A package with no source files yet needs `"files": []` in its `tsconfig.json`, or `tsc` fails.

## Dates

- Calculate dates with `@waypoint/utils/dates`, or the built-in `Temporal`, with no polyfill. They may run in the browser too. Safari does not have `Temporal` yet, and we accept that it fails there for now ([ADR 0021](../../docs/adr/0021-built-in-temporal-for-dates.md), proposed).

## Constants

- Put a constant that more than one workspace needs in `packages/constants`. Keep others beside their code.
- In `contracts`, move a constant to `src/constants.ts` only when several of its files use it. It cannot use `packages/constants`, because it depends only on `zod` (ADR 0002). If a constant is needed both there and in another workspace, ask first.

## Errors

- Handle failures explicitly. Do not swallow errors.
- Anything that loads data needs loading, empty, and error states.

## Dependencies

- Ask before adding a dependency.
- Add it to the workspace that uses it, with `workspace:*` for internal packages.
- Match the versions other workspaces use for shared tools such as React, TypeScript, and Vitest.

## Scope

- Make the change that was asked for. Mention other problems you find instead of fixing them unasked.
- Comments explain why, not what.
