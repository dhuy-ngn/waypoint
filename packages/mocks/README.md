# @waypoint/mocks

Mock providers with artificial latency, chosen errors, and call counters, plus the provider factory.

So far it has the mock network that mocks will share, and a list of mock destinations. There are no providers or factory yet.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there. Do not add an `index.ts`.

A folder is named for what it is about, and holds files with their tests. Name a file that holds only mock data `mock-data.ts`, as in `mock-destinations/mock-data.ts`. Name any other file for what it contains, as `mock-network/mock-network.ts` is. Folders can be nested at any depth to group related mocks. Do not add empty folders, or catch-all ones such as `common/` or `shared/`.

## Mock network

`createMockNetwork` from `@waypoint/mocks/mock-network/mock-network` makes a mock behave like it is behind a slow network that can fail, and counts its calls. It is not a server: it sends nothing, and has no routes or data. Run each mock method through `call`:

```mermaid
flowchart TD
    call["call(name, operation)"] --> count[Count the call]
    count --> wait[Wait]
    wait --> fail{Listed in errors?}
    fail -- Yes --> error[Reject with its error]
    fail -- No --> run[Run the operation]
```

Every call waits 500 ms by default. A call named in `errors` rejects with the error given for it. That happens before the operation runs, so the call changes nothing ([ADR 0016](../../docs/adr/0016-mock-errors-chosen-by-a-map.md)).

```ts
createMockNetwork({
  latencyMs: 0,
  errors: {
    "weather.getForecast": new ApiError(COMMON_ERRORS, {
      code: "INTERNAL_ERROR",
    }),
  },
});
```

This package does not read environment variables. For other errors in a test, have the operation throw them.

## Mock destinations

`MOCK_DESTINATIONS` from `@waypoint/mocks/mock-destinations/mock-data` is a short list of real places for the places mock. It includes a town named Mars, and Hong Kong, which has no region or country name.

The place data is from the [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api), which is based on [GeoNames](https://www.geonames.org/). Both are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It was converted to our format.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/mocks test
```
