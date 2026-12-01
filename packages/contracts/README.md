# @waypoint/contracts

The contracts that the web app and a future API share: their data, errors, and interfaces.

An OpenAPI file, `openapi.yaml`, is the contract, so that the API can be written in Go ([ADR 0023](../../docs/adr/0023-openapi-as-the-api-contract.md)).

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there. Do not add an `index.ts`.

## Files

Contract files sit directly in `src/`, one for each subject. A subject's schemas, errors, and interfaces are together in its file.

| File under `src/` | Import                            | Holds                                          |
| ----------------- | --------------------------------- | ---------------------------------------------- |
| `destination.ts`  | `@waypoint/contracts/destination` | A destination                                  |
| `places.ts`       | `@waypoint/contracts/places`      | Place search and lookup, with `PlacesProvider` |
| `trip.ts`         | `@waypoint/contracts/trip`        | Trips, with `TripRepository`                   |
| `errors.ts`       | `@waypoint/contracts/errors`      | `ApiError` and the codes that every API has    |

- Name a file for its subject, such as `trip.ts`. `type-checks.ts` holds the helpers for type checks.
- Put a test beside its file, such as `trip.test.ts`.
- Put example data in `examples/`, beside `openapi.yaml`, as code in any language can read it. Start its name with its subject, such as `places-query-examples.json`.
- The only folder in `src/` is `generated/`. Do not add others, or an `index.ts`.

## OpenAPI

`openapi.yaml` describes places and trips: their data, operations, and errors. [Kubb](https://kubb.dev) generates TypeScript types and Zod schemas from it.

```mermaid
flowchart LR
    yaml[openapi.yaml] -->|Kubb| types[generated/types.ts]
    yaml -->|Kubb| schemas[generated/zod.ts]
    schemas -->|rules added by hand| layer[destination.ts, places.ts, and trip.ts]
    types -->|types, and checks on types and error codes| layer
    examples[examples/ JSON files] -->|test| layer
```

```bash
pnpm --filter @waypoint/contracts generate
```

- Git ignores `src/generated/` ([ADR 0024](../../docs/adr/0024-generate-contract-code-without-committing-it.md)). `generate` checks the contract with `kubb validate`, and then writes the files. Biome skips them.
- `pnpm install` runs it. So do the Turborepo tasks `check-types`, `test`, `build`, and `dev`, for `contracts` and the packages that depend on it, as when you run `pnpm test`.
- Run it yourself after changing `openapi.yaml` or switching branches, so that your editor sees the new files. Do this too before a command that skips Turborepo, such as `pnpm --filter`. A running `dev` does not run it again.
- `pnpm install` with nothing to install does not run it.
- Check a contract change with `pnpm check-types` and `pnpm test`. Kubb accepts some mistakes, such as a misspelled type.
- Do not edit the files in `src/generated/`, or add files there: `generate` empties the folder.
- Describe a new contract in the file first. Take its types and shapes from there, and do not write them again.
- A rule that the file cannot express is described in the file and written by hand, on top of the generated schema, without declaring a field again. `trimmed(schema, keys)` from `rules.ts` trims the named fields first, and `superRefine(rule, ONLY_IF_VALID)` adds a rule on the whole object that runs only once every field has passed. Use the generated schema directly when there is no such rule, as with `getPlacePathSchema`, `getTripPathSchema`, `listTripsQuerySchema`, and `tripPageSchema`.
- **Some generated schemas lack hand-written rules**, including those for responses that hold them, such as `getTripStatus200Schema`. Use `destinationSchema` from `destination`, `listPlacesInputSchema` from `places`, and `tripSchema`, `tripInputSchema`, and `updateTripInputSchema` from `trip`.
- A hand-written rule applies where its data comes in, not again in the data that holds it. A trip and a page of trips check their destinations as the file describes them, but the time zone check and trimming apply only to a destination from the places provider. A page of trips does not compare each trip's dates.
- Each rule added by hand has examples in a JSON file in `examples/`, which the Go backend can test too: `destination-name-examples.json`, `places-query-examples.json`, `time-zone-examples.json`, `trip-date-examples.json`, and `trip-name-examples.json`.
- An operation's `_ERRORS` is written by hand, as `ApiError` needs the statuses when it runs. `check-types` compares it with the file.
- Run Kubb through these scripts. They set `DO_NOT_TRACK=1`, as its command line sends usage data otherwise.
- The Kubb versions are pinned, including three that `pnpm-workspace.yaml` overrides. Change them together, and compare the output before and after, as Git does not show it.

## Rules

- At runtime, depend only on `zod`, with no React or Next.js imports ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Keep only contracts here: schemas, types, interfaces, errors, and validation rules. General functions belong in other packages, such as `utils`.
- Keep a constant, such as a limit, at the top of the file that uses it. Move it to `src/constants.ts` only when several files here use it. This package cannot import `packages/constants`.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)).

## IDs

An ID that Waypoint creates is a lowercase UUID v7, `UuidV7` in `openapi.yaml` ([ADR 0015](../../docs/adr/0015-uuid-v7-for-waypoint-ids.md), proposed). Do not add `format: uuid` to it: Kubb then drops its pattern, and accepts any UUID. An ID whose format we do not control, such as one from an outside service, is any non-empty text: do not read a meaning from it.

Use schemas directly: do not make a schema for each entity that only renames one, such as `tripIdSchema`. The same goes for any schema. Different kinds of ID are all `string`, so TypeScript does not stop one being used as another. If one entity's format changes, each place that checks its ID has to change.

## Destinations

`destinationSchema` is a place that a trip can go to, in our own format ([ADR 0017](../../docs/adr/0017-schemas-from-external-services.md), proposed). The type of place is not limited.

```mermaid
flowchart LR
    generated[openapi destinationSchema] -->|extended by| destination[destinationSchema]
    names[Trimmed names] -->|added to| destination
    zones[Known time zone rule] -->|added to| destination
```

`region` and `countryName` are optional, as the places service can leave them out. `timeZone` is a known IANA name such as `Asia/Tokyo`, not an offset or an `Etc/` zone, and the value is kept as given.

## Place search

`PlacesProvider` in `places.ts` is the interface that the mock and a real places service follow. It searches for places, and finds one by its ID.

```mermaid
flowchart LR
    provider[PlacesProvider.listPlaces] -->|takes| input[listPlacesInputSchema]
    provider -->|returns a list of| destination[destinationSchema]
    provider -->|rejects with| errors[LIST_PLACES_ERRORS]
    get[PlacesProvider.getPlace] -->|takes| getInput[getPlacePathSchema]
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

`tripSchema` in `trip.ts` is a trip, so far without its days and budget.

```mermaid
flowchart LR
    generated[generated tripSchema] -->|extended by| trip[tripSchema]
    trip -->|1 to 50, in order| destination[destinationSchema]
    rules[Trimmed name and date rules] -->|added to| trip
```

- The name is 1 to 120 characters, once trimmed. A trip has 1 to 50 destinations, and the same one can come up more than once: each time counts.
- The end date is not before the start date, and one-day trips are allowed.
- A trip is shorter than 10 years: its end date, less 10 years, is before its start date. So a trip from 29 February can end on 28 February 10 years later, but not on 1 March.
- That check uses the built-in `Temporal`, so **parse trips on the server only for now**. In a browser without it, `tripSchema` throws instead of returning a result ([ADR 0021](../../docs/adr/0021-built-in-temporal-for-dates.md), proposed).
- `startDate` and `endDate` are real `YYYY-MM-DD` dates, with `format: date` in the file.
- `archived` is stored. A trip's status comes from its dates, with `getTripStatus` in [`@waypoint/trips`](../trips/README.md), and is not stored.
- `etag` is a strong HTTP entity tag with its quotes, such as `"1"` ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed).

`TripRepository` in `trip.ts` is the interface that the mock and a real backend follow. It lists trips, gets one, creates one, updates one, archives or restores one, and deletes one.

```mermaid
flowchart LR
    list[TripRepository.listTrips] -->|takes| listInput[listTripsQuerySchema]
    list -->|returns| page["tripPageSchema (generated)"]
    list -->|rejects with| listErrors[LIST_TRIPS_ERRORS]
    page -->|trips| trip[tripSchema]
    get[TripRepository.getTrip] -->|takes| getInput[getTripPathSchema]
    get -->|returns one| trip
    get -->|rejects with| getErrors[GET_TRIP_ERRORS]
    create[TripRepository.createTrip] -->|takes| createInput[tripInputSchema]
    create -->|returns one| trip
    create -->|rejects with| createErrors[CREATE_TRIP_ERRORS]
```

- A list has either the archived trips or the others. `archived` is `false` if left out.
- The latest start date comes first, and trips that start on the same date are in order of their IDs. So the first trip is not always the next one to happen.
- The list has pages ([ADR 0019](../../docs/adr/0019-http-standards-and-waypoint-api-rules.md), proposed). `limit` is 1 to 100, and 20 if left out. Pass `nextCursor` back as `cursor` for the next page. It is left out on the last page.
- Do not read or build a cursor. It works only with the `archived` value that it came from: with the other one, the input is invalid. The limit can change between pages.
- An archived trip can be got like any other.
- An ID that no trip has rejects with `TRIP_NOT_FOUND`. An ID that is not a lowercase UUID v7 is invalid input.

### Creating a trip

```mermaid
flowchart TD
    input[Name, destination IDs, and dates] --> valid{Valid input?}
    valid -- No --> invalid[INVALID_INPUT]
    valid -- Yes --> lookup[Look up each destination ID once]
    lookup -- No place has an ID --> missing[DESTINATION_NOT_FOUND]
    lookup -- A lookup fails --> failed[UNAVAILABLE or INTERNAL_ERROR]
    lookup -- All found --> save[Save the trip and return it]
```

- The input takes place IDs, not places, so that a trip can only go to places that exist. The same name and date rules apply as for a trip. Dates in the past are allowed.
- `tripInputSchema` uses `Temporal`, so **parse it on the server only for now** too.
- The server sets the ID, the `etag`, and `archived`, which starts `false`. Other fields that are sent are ignored.
- Destinations keep the order of their IDs, repeats included. The trip holds a copy of each place's details.
- A lookup that fails saves nothing. If several fail, the first in the order given decides the error.
- **Creating is not repeat-safe:** sending it again makes another trip. Do not retry it automatically. If it is unclear whether it worked, check the list before trying again. In HTTP, it is a `POST` that answers 201, with `Location` and `ETag` headers.

### Changing a trip

Each change is based on a version of the trip, its `etag`, so that one person's change cannot silently replace another's ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed).

| Operation     | In HTTP                    | What it changes                                                                      |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| `updateTrip`  | `PUT /trips/{id}`          | The name, destinations, and dates, all sent again as when creating. `archived` stays |
| `archiveTrip` | `POST /trips/{id}/archive` | `archived` becomes `true`                                                            |
| `restoreTrip` | `POST /trips/{id}/restore` | `archived` becomes `false`                                                           |
| `deleteTrip`  | `DELETE /trips/{id}`       | The trip is gone for good, archived or not. HTTP answers 204                         |

```mermaid
flowchart TD
    change[Change with an ID and an etag] --> valid{Valid input?}
    valid -- No --> invalid[INVALID_INPUT]
    valid -- Yes --> found{Trip exists?}
    found -- No --> missing[TRIP_NOT_FOUND]
    found -- Yes --> current{Its etag?}
    current -- Another --> changed[TRIP_CHANGED, and nothing is saved]
    current -- The same --> save[Save, with a new etag]
```

- Send the `etag` unchanged, from the trip that the change is based on. In HTTP, it goes in the `If-Match` header. Without it, the input is invalid for now: HTTP's 428 can be chosen with the backend.
- After `TRIP_CHANGED`, load the trip again and let the person decide. Do not retry or overwrite by yourself.
- An update looks up its destinations as creating does, with the same errors. The version is checked before and after the lookups, so a change saved meanwhile still wins.
- Archiving an archived trip, or restoring one that is not archived, changes nothing and keeps the `etag`. It still needs the current `etag`.
- `TRIP_NOT_FOUND`, `TRIP_CHANGED`, and `DESTINATION_NOT_FOUND` are each defined once in `trip.ts`, and shared by the operations that use them. `CodesMatch` in `errors.ts` compares each list with the file.
- If a change is saved but its answer is lost, sending it again gives `TRIP_CHANGED`.
- Changing a start date while someone pages through the list can repeat or skip a trip on their next page.

## Dates and times

Store exact moments in UTC. Keep calendar dates as dates: converting one to a moment can change the day in another time zone. Check a calendar date with `z.iso.date()`, which accepts only real `YYYY-MM-DD` dates. No time schemas exist yet: add each with the first field that needs it.

## Errors

APIs reject with an `ApiError` ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed). Each API has its own definition of the codes it can use and their HTTP statuses, added in its contract file. Its mock and real versions must keep to it. TypeScript does not check what a promise rejects with, so tests must.

- Spread `COMMON_ERRORS`, which every API can use, and add the API's own codes. An API without any can use `COMMON_ERRORS` as its definition.
- Name each code for what happened, such as `TRIP_NOT_FOUND`, not `NOT_FOUND`.
- When several APIs use a code, define it once and spread it into each, so that its status stays the same.

```ts
// As in places.ts.
const GET_PLACE_ERRORS = { ...COMMON_ERRORS, PLACE_NOT_FOUND: 404 } as const;

new ApiError(GET_PLACE_ERRORS, { code: "PLACE_NOT_FOUND" }); // status 404
```

`code` is required. `message` and `cause` are optional, and the message defaults to the code. Never put secrets or internal details in a message.

## Testing

```bash
pnpm --filter @waypoint/vitest-config build
pnpm --filter @waypoint/contracts test
```
