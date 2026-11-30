# @waypoint/trips-logic

Logic that is only about trips, with no React, components, or pages.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there, such as `@waypoint/trips-logic/status/trip-status`. Do not add an `index.ts`. A folder is named for what it is about, and holds files with their tests.

## What belongs here

Rules and calculations that are only about trips ([ADR 0022](../../docs/adr/0022-separate-packages-for-trip-logic-and-components.md), proposed). Do not add React here. Schemas stay in `contracts`, and mocks in `mocks`.

Trip components and React hooks will go in a separate `trips-components` package, created with the first of them. It can import this package, but this package must never import it. Pages belong to the Next.js app, so neither package has them.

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
pnpm --filter @waypoint/trips-logic test
```
