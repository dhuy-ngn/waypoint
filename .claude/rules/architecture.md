# Architecture

## Package boundaries ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md), [ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed)

`apps/web` contains only:

- Route files that re-export a feature package's route files, plus route segment config.
- App-wide wiring: the root layout, theme, global styles, and environment configuration.

Packages:

- Never import from an app.
- Do not read environment variables, except `@waypoint/providers`, which chooses mock or real providers.
- Are tested in their own workspace.

Code with only one consumer still belongs in a package. Tooling does not enforce these boundaries, so check them yourself.

## Feature packages as route folders ([ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed)

A feature package is written as its folder in a Next.js app, and extracted only so that it can be tested. `packages/trips/src/` is `app/trips/`.

- Put route files at the root of `src/`, with Next.js names, such as `page.tsx`, `loading.tsx`, `layout.tsx`, and `[id]/page.tsx`. Each default-exports `Page`, `Loading`, or `Layout`, with no feature prefix. List each in `exports` by name, such as `"./page": "./src/page.tsx"`.
- Put other files in private folders: `_components/` for components, `_lib/` for logic.
- The app's route file re-exports it: `export { default } from "@waypoint/trips/page"`.
- A page loads its own data from `@waypoint/providers`. It does not take the `searchParams` prop: a Client Component reads the query with `useSearchParams` and loads data through the package's Server Actions.
- Put Server Actions in the package's `actions.ts`, and import them directly where they are used.
- Link to the package's own routes by path, such as `/trips/{id}`.
- Test route files with integration tests in `tests.integration/`.

## Next.js in packages ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md))

- Any package, shared ones included, may import any `next/*` API, including `next/cache`, and use `"use cache"`. `contracts` is the exception: see below.
- Put `"use cache"` on reads, not Server Actions. Actions refresh cached data, for example with `updateTag`. `"use cache"` needs `cacheComponents` in `apps/web`, which is not enabled yet.
- A package that imports from `next` lists it in `peerDependencies` and `devDependencies`, at the app's version.
- Declare route config such as `instant` directly in the app's route file; do not re-export it. `instant` needs `cacheComponents`, which is not enabled yet.
- Put `"use client"` in the package file that needs it.
- Do not import server-only APIs, such as `next/headers`, into Client Components.

## Contracts and mocks ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md), [ADR 0003](../../docs/adr/0003-contract-first-mock-first.md))

`packages/contracts` has only places and basic trips, and `packages/mocks` has only what places, and reading and changing trips, need. When creating or changing them:

- `packages/contracts/openapi.yaml` is the contract for data, operations, and error codes ([ADR 0023](../../docs/adr/0023-openapi-as-the-api-contract.md)), which replaces ADR 0002's rules that `contracts` depends only on `zod`, that types come from `z.infer`, and that there is one schema per entity. After changing it, run `pnpm --filter @waypoint/contracts generate`. Never edit or commit `src/generated/`, which Git ignores ([ADR 0024](../../docs/adr/0024-generate-contract-code-without-committing-it.md)). Write a rule that the file cannot express by hand, with examples in a JSON file in `packages/contracts/examples/`, which any language can read.
- At runtime, `@waypoint/contracts` depends only on `zod`, with no React or Next.js imports.
- `contracts` holds only contracts: schemas, types, interfaces, errors, and validation rules. General functions belong in other packages.
- In `contracts`, put files directly in `src/`, one for each subject, such as `src/trip.ts`, with its schemas, errors, and interfaces together. Put its test beside it, such as `src/trip.test.ts`, and its example data in `examples/`, with names that start with the subject. The only folder in `src/` is `src/generated/`, for generated code.
- In `mocks`, put each mock in a folder named for its subject, with its test beside it. A file of Zod schemas is named `schema.ts`, and a file of only mock data `mock-data.ts`. Name any other file for what it contains, such as `src/mock-network/mock-network.ts`. Folders can be nested to group related ones. Do not name them for the kind of code, and do not add empty, `common/`, or `shared/` folders.
- Take types from the generated files. Do not write duplicate types by hand.
- Add a hand-written rule on top of the generated schema, with `trimmed` and `ONLY_IF_VALID` from `contracts/src/rules.ts`. Do not declare a generated field again to add a rule. Apply a rule where its data comes in, not again in data that holds it.
- Describe request and response shapes in the OpenAPI file.
- Export provider and repository interfaces as types only.
- Each API lists the `ApiError` codes it can reject with. Its mock and real versions keep to that list.
- Store exact moments in UTC. Keep calendar dates as `YYYY-MM-DD`.
- IDs that Waypoint creates are lowercase UUID v7. IDs from outside services keep their own format ([ADR 0015](../../docs/adr/0015-uuid-v7-for-waypoint-ids.md), proposed).
- For data from an external service, choose and check the service first. Define only the fields used, in our own schema. Real providers validate and convert the service's data ([ADR 0017](../../docs/adr/0017-schemas-from-external-services.md), proposed).
- Use HTTP standards where they apply, and our own rules for the rest, such as `id`, `name` and pages with a `cursor`. Read [ADR 0019](../../docs/adr/0019-http-standards-and-waypoint-api-rules.md) (proposed) before designing an API.
- Define the contract before the implementation.
- Put mocks in `packages/mocks`, with artificial latency, errors chosen through `errors`, and call counters. Get all three from `createMockNetwork` ([ADR 0016](../../docs/adr/0016-mock-errors-chosen-by-a-map.md)).
- Choosing mock errors in the app is for local development with mocks only. The server ignores the choice when deployed or using real services.
- Add each contract in the same step as the code that first uses it.
- A provider factory chooses mock or real implementations by environment. Do not hard-code mock data in components.
- Validate with the same schemas on the client and the server. `tripSchema` uses `Temporal`, so parsing it throws in a browser without it, such as Safari ([ADR 0021](../../docs/adr/0021-built-in-temporal-for-dates.md), proposed).

## Adding a package

Create it with `pnpm gen package` ([ADR 0004](../../docs/adr/0004-package-scaffolding-turbo-gen.md)). To skip the prompts: `pnpm gen package --args <name> <ts|react> "<purpose>" <true|false>`, where the last answer sets up tests.

- Add the dependencies the package needs, and fill in its README.
- To use it, add `@waypoint/<name>` to the other workspace's dependencies with `workspace:*`. It needs no new `tsconfig.json` `paths` entries.
- Every app and package needs a README. `pnpm lint` checks this.

## Decision records

- ADRs live in `docs/adr`, named `NNNN-title.md`. Create one with `pnpm gen adr`, which fills in `0000-template.md`.
- Write one for a significant decision, including the rejected options.
- **Accepted** ADRs are rules. **Proposed** ADRs describe intent and are not settled. Ask before depending on one in a way that is hard to undo.
- Do not change an ADR's status unless asked.
- If a task conflicts with an accepted ADR, say so instead of working around it.

Currently proposed: widget registry (0007), Markdown notes editor (0008), per-widget resilience and caching (0009), AWS backend (0010), drag and drop library (0013), UUID v7 IDs (0015), schemas from external services (0017), API error codes and trip versions (0018), HTTP standards and API rules (0019), test files beside their code (0020), built-in Temporal for dates (0021), one package for trips (0022), mock scenarios chosen by a cookie (0025), and feature packages that own their routes (0026).
