# 0011. Next.js APIs in feature packages

- Status: Superseded by 0012
- Date: 2026-11-29

## Context and problem statement

[ADR 0006](0006-web-app-as-composition-layer.md) says packages avoid importing `next/*`, with the app passing in navigation and similar behavior. The goal is for `apps/web` to import whole pages from packages and add little beyond route config. Pages need links, images, and navigation, so passing each of these in from the app would put more code and indirection in `apps/web`.

## Considered options

1. Keep Next.js out of all packages, and pass its behavior in through props or providers.
2. Let feature packages use selected Next.js APIs, and keep shared packages free of Next.js.
3. Let any package use any Next.js API.

## Decision outcome

Option 2, so that pages can live in packages while shared packages stay usable without Next.js. This replaces only the `next/*` rule in ADR 0006. The rest of that ADR still applies.

A feature package provides pages and feature UI for the app.

| API                                                                             | Where it may be used            |
| ------------------------------------------------------------------------------- | ------------------------------- |
| `next/link`, `next/image`, `next/navigation`                                    | Feature packages and `apps/web` |
| Other `next/*` imports, including `next/headers`, `next/cache`, and `next/font` | `apps/web` only                 |
| The `"use cache"` directive                                                     | `apps/web` only                 |
| Route segment config, such as `instant`                                         | App route files only            |

`@waypoint/ui`, `@waypoint/components`, `@waypoint/hooks`, and `@waypoint/utils` do not import `next/*`.

Rules:

- Feature packages still do not depend on the app's routes. The app passes in URLs, or functions that build them, for links and navigation.
- Runtime data and caching stay in `apps/web`, which passes data or functions into packages. This keeps [ADR 0009](0009-per-widget-resilience-and-caching.md) unchanged.
- A feature package lists `next` in both `peerDependencies` and `devDependencies`, at the version the app uses.
- A route file may re-export a page from a package. It declares route config directly in the file and does not re-export it.
- A package component that needs `"use client"` declares it in its own file.
- `apps/web` also keeps providers, metadata, and any adapters for route params and server data.

For example, with a hypothetical `@waypoint/trips` package:

```tsx
// apps/web/app/trips/page.tsx
export { TripsPage as default } from "@waypoint/trips/trips-page";

export const instant = true;
```

`instant` needs `cacheComponents` enabled in the Next.js config, which is not done yet.

Allowing another Next.js API in packages needs a new ADR.

## Consequences

### Positive

- Whole pages can live in packages, leaving route files small.
- Shared packages can still be used and tested without Next.js.

### Negative

- Feature packages are tied to Next.js, so an app built on something else cannot easily reuse them.
- Tests may need to mock Next.js APIs, especially navigation hooks.
- Async Server Components are awkward to test in Vitest. Keep them thin, and test components that receive data as props.
- The Next.js version has to be kept the same across the app and feature packages.
- Tooling does not enforce these rules, so they rely on review.
