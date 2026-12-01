# 0002. Separate `contracts` package from `shared`

- Status: Accepted
- Date: 2026-11-29
- Note: for each contract that moves to an OpenAPI file, [ADR 0023](0023-openapi-as-the-api-contract.md) replaces three rules below: depending only on `zod`, types from `z.infer`, and one schema for each entity. The rest of this record still applies.

## Context and problem statement

The web app and a future API both need the same types and validation. A general-purpose `shared` package tends to become a dumping ground and ties consumers to unrelated dependencies.

## Considered options

1. Keep everything in `shared`.
2. Define types separately inside each app.
3. A dedicated `@waypoint/contracts` package.

## Decision outcome

Option 3. Rules for the package:

- Depends only on `zod`; no React or Next imports.
- Types come from `z.infer`, never hand-written duplicates.
- One schema per entity, plus request and response shapes (for example `CreateTripInput`).
- Provider and repository interfaces are type-only exports.

`shared` keeps non-contract utilities, or is dropped if nothing remains.

## Consequences

### Positive

- A Node API can consume the same schemas as the web app.
- Clear dependency direction: apps depend on contracts, never the reverse.

### Negative

- One more package to maintain.
- A compile step may be needed once a Node API consumes it. The web app can use the TypeScript source directly via `transpilePackages`.
