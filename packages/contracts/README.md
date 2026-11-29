# @waypoint/contracts

Zod schemas, types, and provider interfaces shared by the web app and a future API.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/contracts/<file name>`. Do not add an `index.ts`.

## Rules

- Depend only on `zod`, with no React or Next.js imports ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Derive types with `z.infer`.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)).

## Dates and times

Date calculations use the built-in `Temporal`, so they need Node.js 26. Before browser code uses them, the web app must load a polyfill ([ADR 0015](../../docs/adr/0015-temporal-for-date-and-time-calculations.md)).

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
