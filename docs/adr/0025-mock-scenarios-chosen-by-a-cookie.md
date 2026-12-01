# 0025. Mock scenarios chosen by a cookie

- Status: Proposed
- Date: 2026-12-01

## Context and problem statement

[ADR 0016](0016-mock-errors-chosen-by-a-map.md) says the app chooses one mock scenario with `MOCK_SCENARIO`, read on the server. An environment variable needs a restart to change, applies to every browser, and chooses only one scenario. We want to try a page with several failures at once, such as places down and a trip changed elsewhere, and to switch them while the app runs.

The mocks also keep new and changed trips in memory, so they must not be made again for each request.

## Considered options

1. One scenario from `MOCK_SCENARIO`, as ADR 0016 says.
2. A comma-separated list in `MOCK_SCENARIO`.
3. A cookie with a JSON list of scenario names.
4. A cookie with a JSON object of switches, such as `{"places-down": true}`.

## Decision outcome

Option 3. It replaces only how ADR 0016 says the app chooses a scenario. The rest of that record still applies.

- The `waypoint-mock-scenarios` cookie holds a JSON list of names, such as `["places-down","trip-changed"]`. Set it in the browser's developer tools for now.
- The errors of all listed scenarios apply together. Where two fail the same call, the later one in the list wins.
- The app honours the cookie only under `next dev` with mocks. Anywhere else, previews included, it is ignored.
- A name that is not a scenario is ignored, and the other names still apply. A value that is not a JSON list of names chooses no errors, and is logged as a warning in the server's output.
- `createMockNetwork` takes `errors` as a map, or as a function that returns one at the start of each call. The app passes a function that reads the cookie, so one set of mocks serves every request.
- `mocks` reads no cookies or environment variables ([ADR 0006](0006-web-app-as-composition-layer.md)). It provides the cookie's name and how its value is read. The app reads the cookie.

Why the other options were rejected:

- One scenario from `MOCK_SCENARIO`: it cannot combine failures, and needs a restart to change.
- A list in `MOCK_SCENARIO`: it combines failures, but still needs a restart and applies to every browser.
- An object of switches: it gives no reliable order, which the rule for overlapping scenarios needs.

## Consequences

### Positive

- Scenarios change without a restart, per browser, and several can be on at once.
- Trips created while trying scenarios are kept.

### Negative

- Reading the cookie makes a page that calls a mock render on each request in development. A production build does not read it, so a page can be rendered differently there.
- A mock call outside a request, such as at build time, cannot read the cookie and fails in development.
- An overlap is settled quietly, by order. A mistyped name is ignored without a warning, so the scenario seems to do nothing.
- Changing a scenario has no page yet. Editing the cookie by hand is easy to get wrong.
