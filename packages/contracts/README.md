# @waypoint/contracts

Zod schemas, types, and provider interfaces shared by the web app and a future API.

This is changing: an OpenAPI file becomes the contract, one contract at a time, so that the API can be written in Go ([ADR 0023](../../docs/adr/0023-openapi-as-the-api-contract.md)). Nothing has moved yet, so the rules below still apply.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there. Do not add an `index.ts`.

## Folders

A folder is named for what it is about, and holds files with their tests. Folders can be nested at any depth, so a parent folder can group related contracts.

- Put Zod schemas in a file named `schema.ts`.
- Name any other file for what it contains, as `errors/errors.ts` is.

| File under `src/`                                      | Import                                          |
| ------------------------------------------------------ | ----------------------------------------------- |
| `id/schema.ts`                                         | `@waypoint/contracts/id/schema`                 |
| `errors/errors.ts`                                     | `@waypoint/contracts/errors/errors`             |
| `places/destination/schema.ts` (an example of nesting) | `@waypoint/contracts/places/destination/schema` |

Do not name a folder for the kind of code, such as `schemas/`. Do not add empty folders, or catch-all ones such as `common/` or `shared/`.

## Rules

- Depend only on `zod`, with no React or Next.js imports ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Keep only contracts here: schemas, types, interfaces, errors, and validation rules. General functions belong in other packages, such as `utils`.
- Derive types with `z.infer`.
- Keep a constant, such as a limit, at the top of the file that uses it. Move it to `src/constants/constants.ts` only when several files here use it. This package cannot import `packages/constants`.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)).

## IDs

`id/schema.ts` has schemas named for their format:

- `uuidV7IdSchema`, a lowercase UUID v7, for things Waypoint creates ([ADR 0015](../../docs/adr/0015-uuid-v7-for-waypoint-ids.md)).
- `opaqueIdSchema`, any non-empty text, for IDs whose format we do not control, such as those from outside services.

Use these directly: do not make a schema for each entity that only renames one, such as `tripIdSchema`. The same goes for any schema. Different kinds of ID are all `string`, so TypeScript does not stop one being used as another. If one entity's format changes, each place that checks its ID has to change.

## Destinations

`destinationSchema` is a place that a trip can go to, in our own format ([ADR 0017](../../docs/adr/0017-schemas-from-external-services.md), proposed). The type of place is not limited.

```mermaid
flowchart LR
    destination[destinationSchema] -->|id| opaqueId[opaqueIdSchema]
    destination -->|coordinates| coordinates[coordinatesSchema]
    destination -->|timeZone| timeZone[timeZoneSchema]
```

`region` and `countryName` are optional, as the places service can leave them out. `timeZoneSchema` accepts names such as `Asia/Tokyo`, not offsets, and keeps the value as given.

## Place search

`PlacesProvider` in `places/provider.ts` is the interface that the mock and a real places service follow. It searches for places, and finds one by its ID.

```mermaid
flowchart LR
    provider[PlacesProvider.listPlaces] -->|takes| input[listPlacesInputSchema]
    provider -->|returns a list of| destination[destinationSchema]
    provider -->|rejects with| errors[LIST_PLACES_ERRORS]
    get[PlacesProvider.getPlace] -->|takes| getInput[getPlaceInputSchema]
    get -->|returns one| destination
    get -->|rejects with| getErrors[GET_PLACE_ERRORS]
```

- The query is 2 to 200 characters, once trimmed. `limit` is 1 to 20, and 10 if left out.
- A search returns no more than its limit, and has no further pages ([ADR 0019](../../docs/adr/0019-http-standards-and-waypoint-api-rules.md), proposed).
- No match gives an empty list, not an error.
- How places are matched and ordered is up to the provider.
- There is no language field yet: it comes with the first thing that uses it.
- A lookup of an ID that no place has rejects with `PLACE_NOT_FOUND`.

## Trips

`tripSchema` in `trip/schema.ts` is a trip, so far without its days and budget.

```mermaid
flowchart LR
    trip[tripSchema] -->|id| tripId[uuidV7IdSchema]
    trip -->|1 to 50, in order| destination[destinationSchema]
    trip -->|etag| etag[etagSchema]
```

- The name is 1 to 120 characters, once trimmed. A trip has 1 to 50 destinations, and the same one can come up more than once: each time counts.
- The end date is not before the start date, and one-day trips are allowed.
- A trip is shorter than 10 years: its end date, less 10 years, is before its start date. So a trip from 29 February can end on 28 February 10 years later, but not on 1 March.
- That check uses the built-in `Temporal`, so **parse trips on the server only for now**. In a browser without it, `tripSchema` throws instead of returning a result ([ADR 0021](../../docs/adr/0021-built-in-temporal-for-dates.md), proposed).
- `startDate` and `endDate` are real `YYYY-MM-DD` dates, checked with `z.iso.date()`.
- `archived` is stored. A trip's status comes from its dates, with `getTripStatus` in [`@waypoint/trips-logic`](../trips-logic/README.md), and is not stored.
- `etagSchema` is a strong HTTP entity tag with its quotes, such as `"1"` ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed).

`TripRepository` in `trip/repository.ts` is the interface that the mock and a real backend follow. It lists trips and gets one.

```mermaid
flowchart LR
    list[TripRepository.listTrips] -->|takes| listInput[listTripsInputSchema]
    list -->|returns| page[tripPageSchema]
    list -->|rejects with| listErrors[LIST_TRIPS_ERRORS]
    page -->|trips| trip[tripSchema]
    get[TripRepository.getTrip] -->|takes| getInput[getTripInputSchema]
    get -->|returns one| trip
    get -->|rejects with| getErrors[GET_TRIP_ERRORS]
```

- A list has either the archived trips or the others. `archived` is `false` if left out.
- The latest start date comes first, and trips that start on the same date are in order of their IDs. So the first trip is not always the next one to happen.
- The list has pages ([ADR 0019](../../docs/adr/0019-http-standards-and-waypoint-api-rules.md), proposed). `limit` is 1 to 100, and 20 if left out. Pass `nextCursor` back as `cursor` for the next page. It is left out on the last page.
- Do not read or build a cursor. It works only with the `archived` value that it came from: with the other one, the input is invalid. The limit can change between pages.
- `tripPageSchema` contains `tripSchema`, so parse it on the server only too.
- An archived trip can be got like any other.
- An ID that no trip has rejects with `TRIP_NOT_FOUND`. An ID that is not a lowercase UUID v7 is invalid input.

## Dates and times

Store exact moments in UTC. Keep calendar dates as dates: converting one to a moment can change the day in another time zone. Check a calendar date with `z.iso.date()`, which accepts only real `YYYY-MM-DD` dates. No time schemas exist yet: add each with the first field that needs it.

## Errors

APIs reject with an `ApiError` ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed). Each API has its own definition of the codes it can use and their HTTP statuses, added in its contract file. Its mock and real versions must keep to it. TypeScript does not check what a promise rejects with, so tests must.

- Spread `COMMON_ERRORS`, which every API can use, and add the API's own codes. An API without any can use `COMMON_ERRORS` as its definition.
- Name each code for what happened, such as `TRIP_NOT_FOUND`, not `NOT_FOUND`.
- When several APIs use a code, define it once and spread it into each, so that its status stays the same.

```ts
// As in places/errors.ts.
const GET_PLACE_ERRORS = { ...COMMON_ERRORS, PLACE_NOT_FOUND: 404 } as const;

new ApiError(GET_PLACE_ERRORS, { code: "PLACE_NOT_FOUND" }); // status 404
```

`code` is required. `message` and `cause` are optional, and the message defaults to the code. Never put secrets or internal details in a message.

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/contracts test
```
