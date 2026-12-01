# 0006. `apps/web` as a thin composition layer

- Status: Accepted
- Date: 2026-11-29

> [ADR 0012](0012-nextjs-apis-in-all-packages.md) replaces the `next/*` rule below. The rest of this ADR still applies.
>
> [ADR 0014](0014-generated-shadcn-ui-package.md) renames `@waypoint/ui` to `@waypoint/shadcn-ui`.
>
> [ADR 0026](0026-feature-packages-own-their-routes.md) (proposed) replaces the rules below that packages do not depend on the app's routes, and that the app passes server data and providers into packages.

## Context and problem statement

Features written directly inside a Next.js app tend to become coupled to its routing, configuration, and runtime. That makes a component harder to render on its own, so testing it takes more setup than the component deserves. Waypoint needs to decide where application code lives before the first feature is built.

## Considered options

1. Build features inside `apps/web`, and extract a package only when a second consumer appears.
2. Define the application in packages, with `apps/web` acting only as a broker that composes them.

## Decision outcome

Option 2, so that each part can be isolated and given unit or integration tests without running the web app.

`apps/web` contains only what ties the packages to Next.js:

- Routes, layouts, and metadata.
- App-wide wiring, such as providers, global styles, and environment configuration.
- Adapters that pass framework and runtime concerns (route params, navigation, server data) into packages.

Everything else lives in packages: feature UI, business logic, hooks, and utilities. The existing split applies:

| Package                | Contents                                            |
| ---------------------- | --------------------------------------------------- |
| `@waypoint/ui`         | shadcn components and the shared `globals.css` only |
| `@waypoint/components` | Shared components built on `@waypoint/ui`           |
| `@waypoint/hooks`      | Hooks                                               |
| `@waypoint/utils`      | Utilities                                           |

Contracts and mocks follow [ADR 0002](0002-separate-contracts-package.md) and [ADR 0003](0003-contract-first-mock-first.md).

Rules:

- Apps import from packages. Packages never import from an app.
- Packages do not read the app's environment variables or depend on its routes. They receive these values through props, parameters, or providers.
- Packages avoid importing `next/*`. When a component needs navigation or similar behavior, the app passes it in.
- A package is tested in its own workspace. Unit tests cover its parts; integration tests cover them working together, using mock providers where external data is needed.

## Consequences

### Positive

- Components and logic can be tested without starting Next.js.
- Dependencies must be passed in explicitly, so they can be replaced in tests.
- Package tests can be run and cached individually by Turborepo.
- A second app can reuse the packages.

### Negative

- More packages and configuration to maintain. [ADR 0004](0004-package-scaffolding-turbo-gen.md) plans generators to reduce this.
- Even code with a single consumer needs a package and a public export.
- Passing framework behavior into packages adds some indirection.
- These rules are not yet enforced by tooling and rely on review.
- Isolated tests do not show that the app wires the packages together correctly, so that needs separate checks.
- Packages need their own test setup. Each new tested package must also be added to the `merge-blob-reports` dependencies in `packages/vitest-config/turbo.json`, which are currently listed by name.
