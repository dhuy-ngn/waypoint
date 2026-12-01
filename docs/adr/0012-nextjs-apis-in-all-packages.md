# 0012. Next.js APIs in all packages

- Status: Accepted
- Date: 2026-11-29

> [ADR 0026](0026-feature-packages-own-their-routes.md) (proposed) replaces the rules below that packages do not depend on the app's routes, and that `apps/web` keeps providers and adapters for server data. A route file now re-exports a package's file by its Next.js name, such as `export { default } from "@waypoint/trips/page"`.

## Context and problem statement

[ADR 0011](0011-nextjs-apis-in-feature-packages.md) let feature packages import only `next/link`, `next/image`, and `next/navigation`, and required a new ADR for any other Next.js API. It gave no specific reason for excluding some of the others, such as `next/font`. It also kept caching in `apps/web`, as the plan in [ADR 0009](0009-per-widget-resilience-and-caching.md) did, and kept shared packages free of Next.js. Packages may need to define cached reads, and Server Actions that refresh them. This decision sets how far packages may use Next.js.

## Considered options

1. Keep the three-API list from ADR 0011.
2. Add only `next/font`.
3. Allow every `next/*` import in feature packages except caching, and keep shared packages free of Next.js.
4. Allow every `next/*` import in every package except caching.
5. Allow every Next.js API in every package, including caching.

## Decision outcome

Option 5, so that any package can use Next.js without an ADR for each API, and caching can be defined in packages.

Why the other options were rejected:

- Options 1 to 3: they keep restrictions that there is not enough reason for.
- Option 4: packages could not define cached reads, or refresh them from their own Server Actions.

This replaces ADR 0011. It also replaces the `next/*` rule in [ADR 0006](0006-web-app-as-composition-layer.md). The rest of ADR 0006 still applies.

| API                                                                                                                     | Where it may be used       |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `next/*` imports, including `next/link`, `next/image`, `next/navigation`, `next/headers`, `next/font`, and `next/cache` | Any package and `apps/web` |
| The `"use cache"` directives                                                                                            | Any package and `apps/web` |
| Route segment config, such as `instant`                                                                                 | App route files only       |

This includes `@waypoint/ui`, `@waypoint/components`, `@waypoint/hooks`, and `@waypoint/utils`. What belongs in each package does not change. The one exception is the planned `@waypoint/contracts` package, which still depends only on `zod` ([ADR 0002](0002-separate-contracts-package.md)).

Rules:

- Packages still do not depend on the app's routes. The app passes in URLs, or functions that build them, for links and navigation.
- Packages still do not read the app's environment variables.
- `"use cache"` goes on functions or components that read data. A Server Action changes data, then refreshes what was cached, for example with `updateTag`.
- `apps/web` enables `cacheComponents` in the Next.js config, which `"use cache"` needs. It is not enabled yet.
- A package that imports from `next` lists it in both `peerDependencies` and `devDependencies`, at the version the app uses.
- A route file may re-export a page from a package. It declares route config directly in the file and does not re-export it.
- A package component that needs `"use client"` declares it in its own file.
- `apps/web` also keeps providers, metadata, and any adapters for route params and server data.

For example, with a hypothetical `@waypoint/trips` package:

```tsx
// apps/web/app/trips/page.tsx
export { TripsPage as default } from "@waypoint/trips/trips-page";

export const instant = true;
```

`instant` also needs `cacheComponents`.

## Consequences

### Positive

- Whole pages can live in packages, leaving route files small.
- Using another Next.js API in a package no longer needs a new ADR.
- Shared packages follow the same Next.js rule as feature packages.
- A cached read, and the Server Actions that refresh it, can live in the same package.

### Negative

- Any package can become tied to Next.js, including shared ones, so an app built on something else cannot easily reuse it. It can no longer be assumed that shared packages work or can be tested without Next.js.
- Code that imports server-only APIs, such as `next/headers`, cannot be used in Client Components.
- Tests may need to mock more Next.js APIs.
- Async Server Components are awkward to test in Vitest. Keep them thin, and test components that receive data as props.
- The Next.js version has to be kept the same across the app and every package that uses it.
- Cached functions only accept serializable arguments if they use them. A data source with methods, such as a repository object, cannot be passed in and called, so how a cached read in a package gets its data source still needs to be designed.
- Package tests do not show that caching works in the app.
- Tooling does not enforce these rules, so they rely on review.
