# @waypoint/mocks

Mock providers with artificial latency, chosen errors, and call counters.

So far it has the mock network that mocks share, mock destinations, a mock places provider, sample trips with a mock trip repository, error scenarios with the cookie that chooses them, and `createMockProviders`, which makes them all. It makes only mocks: `@waypoint/providers` chooses them, until there are real providers to choose from.

## Usage

Each `.ts` file under `src/` is an entry point, imported by its path from there. Do not add an `index.ts`.

A folder is named for what it is about, and holds files with their tests. Name a file that holds only mock data `mock-data.ts`, as in `destinations/mock-data.ts`. Name any other file for what it contains, as `mock-network/mock-network.ts` is. Folders can be nested at any depth to group related mocks. Do not add empty folders, or catch-all ones such as `common/` or `shared/`.

## Mock network

`createMockNetwork` from `@waypoint/mocks/mock-network/mock-network` makes a mock behave like it is behind a slow network that can fail, and counts its calls. It is not a server: it sends nothing, and has no routes or data. Run each mock method through `call`:

```mermaid
flowchart TD
    call["call(name, operation)"] --> count[Count the call]
    count --> errors["Get the errors (call the function, if given one)"]
    errors --> wait[Wait]
    wait --> fail{Listed in errors?}
    fail -- Yes --> error[Reject with its error]
    fail -- No --> run[Run the operation]
```

Every call waits 500 ms by default. A call named in `errors` rejects with the error given for it. That happens before the operation runs, so the call changes nothing ([ADR 0016](../../docs/adr/0016-mock-errors-chosen-by-a-map.md)).

`errors` can also be a function, which may be async. The network calls it at the start of each call, so the errors can change while the mock data stays the same.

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

`MOCK_DESTINATIONS` from `@waypoint/mocks/destinations/mock-data` is a short list of real places for the places mock. It includes a town named Mars, and Hong Kong, which has no region or country name.

The place data is from the [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api), which is based on [GeoNames](https://www.geonames.org/). Both are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It was converted to our format.

## Sample trips

`MOCK_TRIPS` from `@waypoint/mocks/trips/mock-data` has six trips made from the mock destinations: one returns to a city, one runs across two months in the same year, one across two months and two years, and two are a single day, one of them archived. Their dates are fixed, so which are in the past changes over time.

## Mock trip repository

`createMockTripRepository` from `@waypoint/mocks/trips/mock-repository` lists trips, gets one by its ID, creates one, and changes one. It takes a mock network, a places provider that looks up the destinations of a new trip, and optionally other trips to start from, such as in a test. It checks its input with the same schemas as a real backend would. It does not parse the trips it returns: tests check that the sample trips and a new trip match the contract.

- New trips and changes are kept in memory, by the repository that made them. It is gone when the program restarts, and the sample data does not change.
- It makes a new trip's ID with `randomUUIDv7` from `node:crypto`, so use it on the server only.
- Creating a trip waits for its own call and then for the lookups, and a places provider that fails makes it fail too, as with `places-down`.

```mermaid
flowchart LR
    scenarios[MOCK_SCENARIOS] -->|errors| network[createMockNetwork]
    network --> repository[createMockTripRepository]
    places[PlacesProvider] -->|looks up destinations| repository
    data[MOCK_TRIPS] --> repository
```

Its cursor holds the `archived` filter, and the start date and ID of the last trip on the page. So the next page starts in the right place even if that trip is no longer in the list. A real backend can make its cursors differently.

The call names are `trips.listTrips`, `trips.getTrip`, `trips.createTrip`, `trips.updateTrip`, `trips.archiveTrip`, `trips.restoreTrip`, and `trips.deleteTrip`.

A changed trip gets the next number as its `etag`, such as `"2"` after `"1"`. A real backend can make them differently.

```ts
const network = createMockNetwork();
const places = createMockPlacesProvider(network);
const trips = createMockTripRepository(network, places);
```

## Mock places provider

`createMockPlacesProvider` from `@waypoint/mocks/places/mock-provider` searches the mock destinations and finds one by its ID. It takes a mock network, and checks its input with the same schema as a real provider would.

```mermaid
flowchart LR
    scenarios[MOCK_SCENARIOS] -->|errors| network[createMockNetwork]
    network --> provider[createMockPlacesProvider]
    data[MOCK_DESTINATIONS] --> provider
```

It matches the start of a place's name with `Intl.Collator`, ignoring capitals and accent marks, so `Đà Lạt` finds `Da Lat`. This is simpler than a real service:

- `ha noi` finds nothing, as the name here is `Hanoi`.
- It compares as many characters as the query has, so it misses a match of a different length, such as `strass` for `Straße`.
- It also ignores the Japanese mark that tells `が` from `か`.

A lookup of an ID that is not in the list rejects with `PLACE_NOT_FOUND`.

The call names are `places.listPlaces` and `places.getPlace`.

## Scenarios

`MOCK_SCENARIOS` from `@waypoint/mocks/scenarios/scenarios` names sets of errors, for local testing only ([ADR 0016](../../docs/adr/0016-mock-errors-chosen-by-a-map.md)).

| Scenario                | Effect                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| `places-down`           | Place search and lookup are unavailable, so a trip cannot be created either                      |
| `place-not-found`       | Every lookup finds nothing, even for a real ID, so a trip cannot be created either. Search works |
| `trips-down`            | Reading and changing trips are unavailable                                                       |
| `destination-not-found` | Creating or updating a trip finds no place for a destination, even for a real ID                 |
| `trip-not-found`        | Getting or changing a trip finds nothing, even for a real ID                                     |
| `trip-changed`          | Every change to a trip fails as outdated, even with its current `etag`. Reading works            |

```ts
const network = createMockNetwork({ errors: MOCK_SCENARIOS["places-down"] });
const places = createMockPlacesProvider(network);
```

`errorsForScenarios` makes one errors map from several scenarios. Where two of them fail the same call, the later one wins. It ignores names that are not scenarios.

### Scenario cookie

In local development, `@waypoint/providers` chooses scenarios with the `waypoint-mock-scenarios` cookie ([ADR 0025](../../docs/adr/0025-mock-scenarios-chosen-by-a-cookie.md), proposed). Its value is a JSON list of names, such as `["places-down","trip-changed"]`. `MOCK_SCENARIOS_COOKIE` and `errorsFromScenarioCookie` from `@waypoint/mocks/scenarios/scenario-cookie` give its name and read its value. This package does not read cookies: `@waypoint/providers` does.

```mermaid
flowchart TD
    value[Cookie value] --> json{A JSON list of names?}
    json -- No --> none[No errors, and a problem]
    json -- Yes --> merge[errorsForScenarios]
    merge --> result[Errors of the known names]
```

## Mock providers

`createMockProviders` from `@waypoint/mocks/mock-providers/mock-providers` makes every mock provider, on one network, as the app uses them. It returns the `network`, for its call counters, the `places`, and the `trips`, which look up destinations with those places. It takes the same options as `createMockNetwork`.

Make it once. The trips that it creates and changes are kept in memory, so making it again starts from the sample trips. To change the errors while keeping the trips, pass `errors` as a function.

```ts
const { places, trips } = createMockProviders({ errors: () => chosenErrors });
```

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @waypoint/vitest-config build
pnpm --filter @waypoint/mocks test
```
