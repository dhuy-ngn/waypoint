# @waypoint/trips

Everything that is only about trips: rules, calculations, components, and pages, and later React hooks.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there, such as `@waypoint/trips/status/trip-status`. Do not add an `index.ts`. A folder is named for what it is about, and holds files with their tests.

## What belongs here

Code that is only about trips ([ADR 0022](../../docs/adr/0022-one-package-for-trips.md), proposed). Schemas stay in `contracts`, mocks in `mocks`, and components that other features share in `components`.

Keep logic that does not need React in `.ts` files with no React imports, so it can run anywhere. Components are `.tsx` files. A `.tsx` file is added to `exports` by name when another workspace needs it, such as `@waypoint/trips/page` for the app.

Pages go here too. Route files in `apps/web` pass route params, providers, and Server Actions into them.

Say in a file's documentation if it works only on the server.

## Trip status

`getTripStatus(trip, today)` gives `upcoming` before the start date, `ongoing` from the start date to the end date, and `past` after it. The status is not stored. Archiving is separate, so an archived trip has a status too.

Pass `today` as a `YYYY-MM-DD` date. Text in another form throws a `RangeError`, but a date that does not exist, such as `2027-02-30`, is not caught. Whose time zone gives today's date is not decided yet.

The function only compares text, so it can run in a browser. [`todayIn`](../utils/README.md#dates), which can give today's date, is for the server only for now.

## Dates

`formatDateRange(trip)` gives a trip's dates for people to read, such as `1 – 5 Apr 2027`, or `1 Apr 2027` for a one-day trip, in British English. It reads and formats the dates in UTC, so the days are the same in every time zone. It does not use `Temporal`, so it can run in a browser. The spaces around the dash are thin spaces.

## Trip list

`TripList` shows a page of trips as cards, with a "Next page" link when there is one. `TripCard` shows a trip's name, which links to it, its dates, its status, and its destinations in order. Neither has state, so they render on the server or in the browser, wherever their parent does.

The page in `page.tsx` is the page around them, and a Client Component. It reads the `page` query key, which holds the API's cursor, with `useSearchParams`. Then it calls the `listTrips` it is given, usually a Server Action, and calls it again when the page in the URL changes. It says when there are no trips, and throws an error while rendering, for the app's error boundary. `loading.tsx` is shown while it loads. Both share the heading in `layout.tsx`.

Files that pages use are named as Next.js names them, such as `page.tsx`, `loading.tsx`, and `layout.tsx`. Their component is the default export, named only `Page`, `Loading`, or `Layout`, as the import path says which page it is for. The app's `loading.tsx` re-exports it with `export { default }`.

`getTripPage`, in `list/trip-page.ts`, is what that Server Action calls, on the server. If the cursor is not valid, such as from an old or edited link, it gives the first page instead. It does this on the server because an error reaches the browser without its code.

```mermaid
flowchart LR
    page[page.tsx] -- listTrips --> action[app Server Action]
    action --> getPage[getTripPage]
    getPage --> repo[TripRepository.listTrips]
    page --> list[TripList]
    list --> card[TripCard]
    card --> status[getTripStatus]
    card --> dates[formatDateRange]
```

The app passes in `today`, `listTrips`, and the page's path, so the components do not know its data source or time zone. A trip's link is the page's path, then its ID, as a function cannot be passed to a Client Component.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/trips test
```
