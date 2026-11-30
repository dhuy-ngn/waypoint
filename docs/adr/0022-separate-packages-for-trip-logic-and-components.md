# 0022. Separate packages for trip logic and components

- Status: Proposed
- Date: 2026-11-30

## Context and problem statement

Working out a trip's status is the first code that is only about trips. [ADR 0006](0006-web-app-as-composition-layer.md) says that business logic and feature UI go in packages, but not in which ones. [ADR 0012](0012-nextjs-apis-in-all-packages.md) allows pages in packages, so packages for one feature need to say whether they hold them.

## Considered options

1. Put trip logic in `utils`.
2. Put it in `contracts`, beside `tripSchema`.
3. One `logic` package for the logic of every feature.
4. One `trips` package with trip logic and components.
5. A package for trip logic, and a `trips-components` package for trip components.

For the logic package, the names `trips`, `trips-logic`, `trips-core`, `trips-domain`, and `trips-rules` were compared.

Having pages in a trip package was also discussed.

## Decision outcome

Option 5: each package has one job and one setup.

- `@waypoint/trips-logic` holds the rules and calculations that are only about trips, with no React.
- `@waypoint/trips-components` will hold trip components and React hooks. It is created with the first of them.
- `trips-components` can import `trips-logic`. `trips-logic` never imports `trips-components`.
- `trips-logic` is named for what it holds, and pairs with `trips-components`. A plain `trips` does not show that components are elsewhere, `core` is vague, `domain` is a design term that not everyone knows, and `rules` may sound too narrow for calculations.
- Neither has pages, as we prefer pages to belong to the Next.js app.
- Schemas stay in `contracts`, mocks in `mocks`, and components that other features share in `components`.

Why the other options were rejected:

- `utils`: it would mix trip rules with general utilities. It already depends on React and Shiki, and would also depend on trip contracts.
- `contracts`: it holds contracts and validation rules, and has no React. A status calculation is neither a contract nor a validation rule.
- One `logic` package: unrelated logic and dependencies could pile up in it.
- One `trips` package: it would need both `.ts` and `.tsx` exports and two kinds of test setup, where [the package generator](0004-package-scaffolding-turbo-gen.md) creates either a TypeScript or a React package. Its logic would also share dependencies with its components.

[Turborepo's guide](https://turborepo.dev/docs/crafting-your-repository/creating-an-internal-package) recommends one purpose for each package, as a practice rather than a strict rule. It does not compare these options.

This covers only trips. It does not say that every feature needs two packages. ADR 0012 still allows pages in packages, and its example of a page in a hypothetical `@waypoint/trips` does not describe this one.

Still open:

- Whether pages should be kept out of every package. That would change ADR 0012, which is accepted, so it needs a new ADR.

## Consequences

### Positive

- Trip logic can be used and tested without React, such as by other TypeScript code.
- Each package keeps a setup that the generator already makes.

### Negative

- Some changes will touch both packages.
- Using the same split for other features would add many packages.
- Pages in the app are not covered by package tests.
- Nothing checks that React and pages stay out of `trips-logic`, or that it does not import `trips-components`.
