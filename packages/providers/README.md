# @waypoint/providers

The providers that pages and Server Actions use on the server, and today's date. Only mock providers exist so far. Server only: do not import it into a Client Component.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/providers/<file name>`. Do not add an `index.ts`.

```ts
import { getProviders } from "@waypoint/providers/providers";
import { today } from "@waypoint/providers/today";

const page = await getProviders().trips.listTrips({});
const status = getTripStatus(trip, today());
```

## Providers

`getProviders()` gives the places and trips providers. It is the one place that chooses mock or real providers, and the only package that reads environment variables to do so ([ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed).

It makes them once and keeps them on `globalThis`, so trips created in development survive hot reloads, until the server restarts. A change to `@waypoint/mocks`, such as its sample data, makes them again on the next request, with no restart. That also drops the trips created so far.

Under `next dev`, the `waypoint-mock-scenarios` cookie makes chosen mock calls fail ([ADR 0025](../../docs/adr/0025-mock-scenarios-chosen-by-a-cookie.md), proposed). Set it in the browser's developer tools to a JSON list of scenario names, such as `["places-down","trip-changed"]`, and delete it to stop. The scenarios are listed in the [mocks README](../mocks/README.md#scenarios). Unknown names are ignored. A value that is not a JSON list of names appears as a warning in the dev server's output. A production build ignores the cookie.

## In tests

`setMockProviders(options)` from `@waypoint/providers/set-mock-providers` makes `getProviders` give new mock providers with the options given, such as `{ latencyMs: 0 }`, or `errors` from a scenario. Call it before each test. It is for tests only.

## Today's date

`today()` gives today's `YYYY-MM-DD` date in `Asia/Ho_Chi_Minh`, where the app's people are, such as for trip statuses. It uses `Temporal`, so it runs on the server only. Call `connection()` from `next/server` first in a page that uses it, or Next.js may fix the date when it builds the page.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @waypoint/vitest-config build
pnpm --filter @waypoint/providers test
```
