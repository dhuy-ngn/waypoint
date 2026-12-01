# @waypoint/trips

Everything that is only about trips: rules, calculations, components, and pages, and later React hooks.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there, such as `@waypoint/trips/status/trip-status`. Do not add an `index.ts`. A folder is named for what it is about, and holds files with their tests.

## What belongs here

Code that is only about trips ([ADR 0022](../../docs/adr/0022-one-package-for-trips.md), proposed). Schemas stay in `contracts`, mocks in `mocks`, and components that other features share in `components`.

Keep logic that does not need React in `.ts` files with no React imports, so it can run anywhere. Components are `.tsx` files. A `.tsx` file is added to `exports` by name when another workspace needs it, such as `@waypoint/trips/list/page` for the app.

Pages go here too. Route files in `apps/web` pass route params, providers, and Server Actions into them.

Say in a file's documentation if it works only on the server.

## Trip status

`getTripStatus(trip, today)` gives `upcoming` before the start date, `ongoing` from the start date to the end date, and `past` after it. The status is not stored. Archiving is separate, so an archived trip has a status too.

Pass `today` as a `YYYY-MM-DD` date. Text in another form throws a `RangeError`, but a date that does not exist, such as `2027-02-30`, is not caught. Whose time zone gives today's date is not decided yet.

The function only compares text, so it can run in a browser. [`todayIn`](../utils/README.md#dates), which can give today's date, is for the server only for now.

## Dates

`formatDateRange(trip)` gives a trip's dates for people to read, such as `1 – 5 Apr 2027`, or `1 Apr 2027` for a one-day trip, in British English. It reads and formats the dates in UTC, so the days are the same in every time zone. It does not use `Temporal`, so it can run in a browser. The spaces around the dash are thin spaces.

## Trip list

`TripList` shows a page of trips as cards, with a "Next page" link when there is one. `TripCard` shows a trip's name, which links to it, its dates, its status, and its destinations in order. Both are Server Components with no state.

`TripsPage`, in `list/page.tsx`, is the page around them. It loads a page of trips that are not archived from the `listTrips` it is given, and says when there are none. The `page` query key holds the API's cursor. If that cursor is not valid, such as from an old or edited link, the page shows the first page instead. It throws any other error, for the app's error boundary. `TripsPageLoading`, in `list/loading.tsx`, is shown while it loads. Both share the heading in `list/layout.tsx`. Files that pages use are named as Next.js names them, such as `page.tsx` and `loading.tsx`, and their component is the default export, so that the app's `loading.tsx` can re-export it with `export { default }`.

```mermaid
flowchart LR
    page[TripsPage] --> list[TripList]
    page -.-> repo[TripRepository.listTrips]
    list --> card[TripCard]
    card --> status[getTripStatus]
    card --> dates[formatDateRange]
```

The app passes in `today`, the repository, and the paths, so the components do not know its routes, data source, or time zone.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/trips test
```
