# @waypoint/contracts

Zod schemas, types, and provider interfaces shared by the web app and a future API.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/contracts/<file name>`. Test files are not. Do not add an `index.ts`.

## Rules

- Depend only on `zod`, with no React or Next.js imports ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Keep only contracts here: schemas, types, interfaces, errors, and validation rules. General functions belong in other packages, such as `utils`.
- Derive types with `z.infer`.
- Keep a constant, such as a limit, at the top of the file that uses it. Move it to `constants.ts` only when several files here use it. This package cannot import `packages/constants`.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)).

## IDs

`id.ts` has schemas named for their format:

- `uuidV7IdSchema`, a lowercase UUID v7, for things Waypoint creates ([ADR 0015](../../docs/adr/0015-uuid-v7-for-waypoint-ids.md)).
- `opaqueIdSchema`, any non-empty text, for IDs whose format we do not control, such as those from outside services.

Give each entity's ID its own name, such as `placeIdSchema`, and use that name in other schemas. A shared format does not stop one kind of ID being used as another: their types are all `string`.

## Destinations

`destinationSchema` is a place that a trip can go to, in our own format ([ADR 0017](../../docs/adr/0017-schemas-from-external-services.md), proposed). The type of place is not limited.

```mermaid
flowchart LR
    destination[destinationSchema] -->|id| placeId[placeIdSchema]
    destination -->|coordinates| coordinates[coordinatesSchema]
    destination -->|timeZone| timeZone[timeZoneSchema]
```

`region` and `countryName` are optional, as the places service can leave them out. `timeZoneSchema` accepts names such as `Asia/Tokyo`, not offsets, and keeps the value as given.

## Dates and times

Store exact moments in UTC. Keep calendar dates as dates: converting one to a moment can change the day in another time zone. No date or time schemas exist yet: add each with the first field that needs it.

## Errors

APIs reject with an `ApiError` ([ADR 0018](../../docs/adr/0018-api-error-codes-and-trip-versions.md), proposed). Each API has its own definition of the codes it can use and their HTTP statuses, added in its contract file. Its mock and real versions must keep to it. TypeScript does not check what a promise rejects with, so tests must.

- Spread `COMMON_ERRORS`, which every API can use, and add the API's own codes. An API without any can use `COMMON_ERRORS` as its definition.
- Name each code for what happened, such as `TRIP_NOT_FOUND`, not `NOT_FOUND`.
- When several APIs use a code, define it once and spread it into each, so that its status stays the same.

```ts
// An example: no API has its own codes yet.
const GET_PLACE_ERRORS = { ...COMMON_ERRORS, PLACE_NOT_FOUND: 404 } as const;

new ApiError(GET_PLACE_ERRORS, { code: "PLACE_NOT_FOUND" }); // status 404
```

`code` is required. `message` and `cause` are optional, and the message defaults to the code. Never put secrets or internal details in a message.

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/contracts test
```
