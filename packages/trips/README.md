# @waypoint/trips

Everything that is only about trips: rules and calculations now, and later components, React hooks, and pages.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there, such as `@waypoint/trips/status/trip-status`. Do not add an `index.ts`. A folder is named for what it is about, and holds files with their tests.

## What belongs here

Code that is only about trips ([ADR 0022](../../docs/adr/0022-one-package-for-trips.md), proposed). Schemas stay in `contracts`, mocks in `mocks`, and components that other features share in `components`.

Keep logic that does not need React in `.ts` files with no React imports, so it can run anywhere. There are no components yet. The first one adds React, its test setup, and exports for `.tsx` files.

Pages go here too. Route files in `apps/web` pass route params, providers, and Server Actions into them.

Say in a file's documentation if it works only on the server.

## Trip status

`getTripStatus(trip, today)` gives `upcoming` before the start date, `ongoing` from the start date to the end date, and `past` after it. The status is not stored. Archiving is separate, so an archived trip has a status too.

Pass `today` as a `YYYY-MM-DD` date. Text in another form throws a `RangeError`, but a date that does not exist, such as `2027-02-30`, is not caught. Whose time zone gives today's date is not decided yet.

The function only compares text, so it can run in a browser. [`todayIn`](../utils/README.md#dates), which can give today's date, is for the server only for now.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/trips test
```
