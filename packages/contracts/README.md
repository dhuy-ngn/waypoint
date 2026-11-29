# @waypoint/contracts

Zod schemas, types, and provider interfaces shared by the web app and a future API.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/contracts/<file name>`. Do not add an `index.ts`.

## Rules

- Depend only on `zod`, with no React or Next.js imports ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Keep only contracts here: schemas, types, interfaces, errors, and validation rules. General functions belong in other packages, such as `utils`.
- Derive types with `z.infer`.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)).

## IDs

Use `idSchema`, a lowercase UUID v7, for things Waypoint creates ([ADR 0015](../../docs/adr/0015-uuid-v7-for-waypoint-ids.md)). IDs from outside services, such as place IDs, keep their own format, so do not use it for them.

## Dates and times

| Value | Schema | Example |
|---|---|---|
| Calendar date | `isoDateSchema` | `2026-12-01` |
| Local time at a place | `localTimeSchema` | `09:00` |

Store exact moments in UTC. No schema for them exists yet: add one with the first field that needs it. Keep calendar dates as dates: converting one to a moment can change the day in another time zone.

## Errors

APIs reject with a `ContractError`. Each API narrows it to its own codes, and its mock and real versions must keep to them. TypeScript does not check what a promise rejects with, so tests must.

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/contracts test
```
