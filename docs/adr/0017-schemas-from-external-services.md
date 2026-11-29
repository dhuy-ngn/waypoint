# 0017. Schemas from external services

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Some data comes from an external service, such as places, weather and exchange rates. We build against mocks first ([ADR 0003](0003-contract-first-mock-first.md)), want little to change when real services replace them, and may change services later. We need to decide whose schema those contracts follow.

## Considered options

1. Our own schema, based on a service's fields. Each real provider converts to it.
2. The fields we use from the service, with its names, types and structure.
3. The service's whole schema.

## Decision outcome

Option 1, so that service-specific details stay in the provider.

- Choose and check a service before writing its contract and mock, so that the contract needs only data the service can supply.
- Define only the fields we use, with our own names and structure. Our naming rules and [ADR 0019](0019-http-standards-and-waypoint-api-rules.md) apply, such as `countryCode`.
- Mocks return data in our format.
- A real provider validates the service's response, converts it and turns its errors into `ApiError`. Test the conversion.
- Make a field optional if the service can leave it out and we can work without it.
- Store IDs from a service as text, whatever type it uses.
- Place IDs have no `source` field yet, as there is only one service. Before accepting place IDs from a second service, add `source` and label the existing ones.

Why the other options were rejected:

- The service's fields: they need less conversion code, but its names and structure would reach the app, mocks and saved data.
- The whole schema: it has the same problem, and every unused field would also need a schema and mock data.

### Places: Open-Meteo, for now

Places come from the [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api), whose data is based on GeoNames. This does not choose a weather or exchange rate service.

Checked on 2026-11-29:

- **Use:** the free service is for non-commercial use and needs no key. A private app without ads or subscriptions is one of the [terms'](https://open-meteo.com/en/terms) examples. Check again before any commercial or promotional use.
- **Limits:** 600 calls a minute, 5,000 an hour, 10,000 a day and 300,000 a month, applied by IP address and application. The [pricing page](https://open-meteo.com/en/pricing) says the monthly limit is not enforced yet.
- **Credit:** the [licence](https://open-meteo.com/en/licence) asks for a link to Open-Meteo next to displayed data, and GeoNames data also needs credit.
- **Fields seen:** `id` is a number. `admin1` and `country` can be missing: Hong Kong had no `country`. A search without matches had no `results` field.
- **Lookup:** an unknown ID returned HTTP 400 with the reason `Location ID not found.` Bad input also returns 400. The documentation barely describes lookup by ID, and the pages read did not give this reason.
- **Place types:** search cannot filter by type. For now, only cities and towns are wanted. The provider can filter on [`feature_code`](https://www.geonames.org/export/codes.html), whose town codes include villages. Do not build this limit into the contract: islands, national parks and others should count later.
- **Language:** names change with the `language` parameter. Use English by default, and let the app pass another. Which languages work has not been fully checked.
- **Not found in the pages read:** a rule on saving results, or a promise that IDs stay the same.

## Consequences

### Positive

- Replacing the mock with a real provider does not change the data's shape.
- Changing services, or a change in a service's fields, mostly affects its provider.

### Negative

- Each real provider needs conversion code and tests.
- Another service may lack a field we require or identify places differently, so the contract or saved data may still need to change.
- Another service will use different place IDs. `source` will say who issued an ID, but will not translate it.
- Open-Meteo gives no uptime guarantee and can change its terms.
- A place ID might stop working, as GeoNames records can be deleted. Save the place details with the trip.
- Some Vietnamese searches give poor results. `Ha Noi` in English found only a place in Ninh Binh, not the capital. `Saigon` did not show the main Ho Chi Minh City result among the first five.
- Names that look the same can use different characters: the Vietnamese result for Đà Lạt began with `Ð`, not `Đ`.
- Filtering by type after a search can leave fewer results than asked for.
