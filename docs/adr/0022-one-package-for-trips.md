# 0022. One package for trips

- Status: Proposed
- Date: 2026-11-30, changed 2026-12-01 twice

## Context and problem statement

Working out a trip's status is the first code that is only about trips. [ADR 0006](0006-web-app-as-composition-layer.md) says that business logic and feature UI go in packages, but not in which ones. [ADR 0012](0012-nextjs-apis-in-all-packages.md) allows pages in packages, so packages for one feature need to say whether they hold them.

This record first chose two packages, `trips-logic` and `trips-components`, with no pages. On 2026-12-01 we chose one package with pages instead, before any trip components existed.

## Considered options

1. Put trip logic in `utils`.
2. Put it in `contracts`, beside `tripSchema`.
3. One `logic` package for the logic of every feature.
4. One `trips` package with trip logic, components, and pages.
5. A package for trip logic, and a `trips-components` package for trip components.

For the logic package in option 5, the names `trips`, `trips-logic`, `trips-core`, `trips-domain`, and `trips-rules` were compared.

## Decision outcome

Option 4: everything that is only about trips is in one place, and the app only connects it to routes, as ADR 0006 and ADR 0012 intend.

- `@waypoint/trips` holds trip rules and calculations, components, React hooks, pages, and Server Actions. It is the `app/trips/` route folder, extracted so that it can be tested ([ADR 0026](0026-feature-packages-own-their-routes.md), proposed).
- Logic that does not need React stays in `.ts` files with no React imports, so it can run anywhere, such as in a test without a DOM.
- Route files in `apps/web` re-export its route files, such as `export { default } from "@waypoint/trips/page"`.
- Schemas stay in `contracts`, mocks in `mocks`, and components that other features share in `components`.
- It is a TypeScript package until its first component. That step adds React, the React TypeScript and test setup, and a way to export both `.ts` and `.tsx` files.

It exports `.ts` files with one `"./*"` pattern, and each `.tsx` file that another workspace needs by name, such as `./page`. One `"./*"` pattern that tries `./src/*.ts` and then `./src/*.tsx` worked with TypeScript and `next build`, but Vitest used only the first, so it could not find a `.tsx` file.

Why the other options were rejected:

- `utils`: it would mix trip rules with general utilities. It already depends on React and Shiki, and would also depend on trip contracts.
- `contracts`: it holds contracts and validation rules, and has no React. A status calculation is neither a contract nor a validation rule.
- One `logic` package: unrelated logic and dependencies could pile up in it.
- Two packages (the first choice): a change to one trip feature would often touch both, and pages would need a third place to live. Their main benefit, logic without React, is kept by keeping logic in files with no React imports.

[Turborepo's guide](https://turborepo.dev/docs/crafting-your-repository/creating-an-internal-package) recommends one purpose for each package, as a practice rather than a strict rule. Here, the purpose is trips.

This covers only trips. It does not say how other features are packaged.

## Consequences

### Positive

- One package to look in for anything about trips, and the app stays thin.
- Pages are covered by the package's tests.

### Negative

- [The package generator](0004-package-scaffolding-turbo-gen.md) makes either a TypeScript or a React package, so the React setup is added by hand.
- Its `.tsx` route files are listed in `exports` one by one.
- Anything that imports only its logic still installs React with it.
- Nothing checks that its logic files do not import React.
