# 0026. Feature packages own their routes

- Status: Proposed
- Date: 2026-12-01

## Context and problem statement

[ADR 0006](0006-web-app-as-composition-layer.md) and [ADR 0012](0012-nextjs-apis-in-all-packages.md) put pages in packages, but keep the app in charge of their data and routes: route files pass in providers, server data, Server Actions, and functions that build URLs. Building the trips list showed what that costs. `apps/web/app/trips/` grew an adapter for each page and a Server Action that only forwarded a call, and the page in `@waypoint/trips` could not be rendered as Next.js renders it, so its tests covered a different shape from the one that runs.

Pages live in packages so that they can be tested without running the app ([ADR 0006](0006-web-app-as-composition-layer.md)). This decides how much of a route a feature package owns.

## Considered options

1. Keep the app in charge: route files pass data, actions, and URL builders into package pages.
2. A feature package is its route folder: it owns the route's files, loads its own data, has its own Server Actions, and links to its own routes. Route files in the app only re-export them.
3. Move pages back into `apps/web`, and keep only components and logic in packages.

## Decision outcome

Option 2: a feature package is written as if it were its folder in a Next.js app, such as `app/trips/`, and is extracted only so that it can be tested on its own.

Why the other options were rejected:

- Option 1: each page needs an adapter in the app, and its tests cannot render it as Next.js does.
- Option 3: pages could then be tested only by running the app, which ADR 0006 set out to avoid.

Rules:

- A feature package mirrors one route folder. `packages/trips/src/` is `app/trips/`: route files sit at its root with Next.js names, such as `page.tsx`, `loading.tsx`, `layout.tsx`, and `[id]/page.tsx`. Each default-exports a component named only `Page`, `Loading`, or `Layout`, as the import path says which route it is for.
- Other files go in Next.js [private folders](https://nextjs.org/docs/app/getting-started/project-structure#private-folders): `_components/` for components, and `_lib/` for logic.
- A route file in `apps/web` re-exports the package's file, such as `export { default } from "@waypoint/trips/page"`. Route segment config, such as `instant`, is still declared in the app's route file ([ADR 0012](0012-nextjs-apis-in-all-packages.md)).
- Pages load their data themselves. A page does not take the `searchParams` prop: a Client Component reads the query with `useSearchParams`, and loads what it needs through the package's Server Actions. How a page reads route params, such as `[id]`, is decided with the first one.
- Data comes from a server-only `@waypoint/providers` package. It chooses mock or real providers, and is the only package that reads environment variables to do so. It also gives today's date.
- A package's Server Actions are in its own `actions.ts`, and its Client Components import them directly.
- A package links to its own routes by their path, such as `/trips/{id}`. The app mounts it at that path.
- Integration tests render the package's route files, with the mock providers, from a `tests.integration/` folder in the package. They mock only the Next.js runtime, such as `next/headers` and `next/navigation`.

This replaces two rules in ADR 0006 and the matching ones in ADR 0012: that packages do not depend on the app's routes, and that the app passes server data, providers, and Server Actions into packages. The rest of both still applies, including that packages never import from an app.

## Consequences

### Positive

- Route files in the app are one line each, and a page reads as it would in a Next.js app.
- Integration tests render the same page that runs, with the same providers and mock scenarios.
- Everything about a route, including its Server Actions, is in one package.

### Negative

- A package is tied to the path it is mounted at. Mounting it elsewhere means changing its links.
- Pages depend on `@waypoint/providers`, so tests use its mocks, or mock it, instead of passing data in.
- Rendering async Server Components in Vitest needs care, and the tests mock parts of the Next.js runtime.
- Data that depends on the query loads in the browser, after the page arrives, through Server Actions. Next.js runs those one at a time for each browser, and describes them as being for changing data.
- How a link to another feature's route is built is not decided yet.
- Tooling does not check that the app's route files only re-export.
