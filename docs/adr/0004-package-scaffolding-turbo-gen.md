# 0004. Package scaffolding with `turbo gen`

- Status: Accepted
- Date: 2026-11-29

> Packages no longer have `index.ts` files, so the package generator does not emit `src/index.ts`. The rest of this ADR still applies.

## Context and problem statement

The monorepo will hold many packages, and each needs consistent config, scripts, and a README. Creating them by hand invites drift.

## Considered options

1. Copy and paste an existing package.
2. A standalone generator (Hygen or Plop).
3. Turborepo generators (`turbo gen`).

## Decision outcome

Option 3. Generators live in `turbo/generators`.

- The package generator prompts for a name and emits `package.json` (`@waypoint/<name>`), a `tsconfig.json` extending the config in `packages/typescript-config`, `src/index.ts`, a README from a shared template, and an optional Vitest config.
- A second generator creates numbered ADRs from the template.
- A CI check fails when a package has no README.

The package generator has two types: TypeScript library and React library. There is no Next.js app type, because only one app is needed.

Run them with `pnpm gen package` and `pnpm gen adr`. The README check runs as part of `pnpm lint`, and CI runs that.

## Consequences

### Positive

- Every package starts with the same structure and documentation.
- No extra tooling beyond Turborepo.

### Negative

- Templates need upkeep as conventions change.
