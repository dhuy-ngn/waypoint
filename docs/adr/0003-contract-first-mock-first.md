# 0003. Contract-first, mock-first development

- Status: Accepted
- Date: 2026-11-29

> [ADR 0016](0016-mock-errors-chosen-by-a-map.md) replaces the random failures below: mocks fail only the calls chosen for them. The rest of this ADR still applies.

## Context and problem statement

The backend and external APIs (weather, places, exchange rates) are not ready, but UI work should not wait. The app needs a clean seam for swapping in real implementations later.

## Considered options

1. Build the backend first.
2. Hard-code mock data inside components.
3. Define contracts first, with mock implementations behind interfaces.

## Decision outcome

Option 3.

- Interfaces `TripRepository`, `WeatherProvider`, `PlacesProvider`, and `ExchangeRateProvider` live in `@waypoint/contracts`.
- Mock implementations live in `packages/mocks`, with artificial latency, random failures, and call counters.
- A provider factory selects mock or real implementations by environment.

## Consequences

### Positive

- Swapping in real providers does not change UI code.
- Loading states, error boundaries, and caching behavior can be tested now; call counters prove cache hits.

### Negative

- Mocks must stay faithful to real API behavior.
- Interfaces must be designed up front.
