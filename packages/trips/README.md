# @waypoint/trips

The `/trips` routes, written as the `app/trips/` folder of a Next.js app and extracted so that they can be tested on their own ([ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed). It holds everything that is only about trips: pages, Server Actions, components, and rules.

## Layout

```text
src/
  page.tsx          /trips, the list (Server Component)
  loading.tsx       shown while a trips route loads
  layout.tsx        the frame around every trips route
  actions.ts        Server Actions
  _components/      components used by the routes
  _lib/             trip rules, dates, and paths
```

`src/` mirrors `app/trips/`. Route files have Next.js names, and each default-exports `Page`, `Loading`, or `Layout`. The app's route files re-export them, such as `export { default, metadata } from "@waypoint/trips/page"`. Folders that start with `_` are Next.js private folders: they are not routes, and are not exported.

Only route files are in `exports`, each by name. Add one when the app gets a new route file.

## What belongs here

Code that is only about trips ([ADR 0022](../../docs/adr/0022-one-package-for-trips.md), proposed). Schemas stay in `contracts`, mocks in `mocks`, the choice of providers in `providers`, and components that other features share in `components`.

Keep logic that does not need React in `.ts` files with no React imports, so it can run anywhere. Say in a file's documentation if it works only on the server.

## The trips list

`page.tsx` shows the trips that are not archived, a page at a time, and is titled "Trips". Next.js builds it once, as a static page: the trips, and today's date, are worked out in the browser.

`PagedTripList` is a Client Component. It reads the `page` query key, which holds the API's cursor, with `useSearchParams`, and loads that page through the `listTrips` Server Action. It loads again when the key changes, shows `TripListSkeleton` meanwhile, says when there are no trips, and throws an error while rendering, for the app's error boundary.

`listTrips` calls `getTripPage` on the server. If the cursor is not valid, such as from an old or edited link, it gives the first page instead. It does this on the server because an error reaches the browser without its code.

```mermaid
flowchart LR
    page[page.tsx] --> paged[PagedTripList]
    paged -- listTrips --> action[actions.ts]
    action --> getPage[getTripPage]
    getPage --> providers["@waypoint/providers"]
    paged --> list[TripList]
    list --> card[TripCard]
    card --> status[getTripStatus]
    card --> dates[formatDateRange]
```

`TripList` shows a page of trips as cards, with a "Next page" link when there is one. `TripCard` shows a trip's name, which links to it, its dates, its status, and its destinations in order. Links are built in `_lib/paths.ts`, as the app mounts this package at `/trips`.

## Trip status

`getTripStatus(trip, today)` gives `upcoming` before the start date, `ongoing` from the start date to the end date, and `past` after it. The status is not stored. Archiving is separate, so an archived trip has a status too.

`TripCard` passes `today()` from `_lib/today.ts`: the date in `Asia/Ho_Chi_Minh`, where the app's people are, from the device's clock, using `Temporal`. In Safari, which does not have `Temporal` yet, the list shows the app's error page instead. Pass `today` as a `YYYY-MM-DD` date. Text in another form throws a `RangeError`, but a date that does not exist, such as `2027-02-30`, is not caught. The function only compares text, so it can run in a browser.

## Dates

`formatDateRange(trip)` gives a trip's dates for people to read, such as `1 – 5 Apr 2027`, or `1 Apr 2027` for a one-day trip, in British English. It reads and formats the dates in UTC, so the days are the same in every time zone. It does not use `Temporal`, so it can run in a browser. The spaces around the dash are thin spaces.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

Integration tests in `tests.integration/` render the route files with the mock providers, as Next.js would, and check what people see: the list, each card, paging, the empty and loading states, and errors. They mock only `useSearchParams`, and the clock that `Temporal` reads. See [testing.md](../../.claude/rules/testing.md#integration-tests-for-routes-adr-0026-proposed).

```bash
pnpm --filter @waypoint/vitest-config build
pnpm --filter @waypoint/trips test
```
