# web

The Waypoint web app, built with Next.js.

From the repository root:

```bash
pnpm dev:web
```

Then open http://localhost:3000.

## Where code goes

This app only composes packages and connects them to Next.js. See [ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md) and [ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md).

| Code                               | Location                    |
| ---------------------------------- | --------------------------- |
| Routes, route config, and metadata | `app/`                      |
| Pages and feature UI               | Feature packages (none yet) |
| App wiring, such as providers      | `components/`               |
| Data providers, on the server      | `server/`                   |
| Shared components                  | `@waypoint/components`      |
| shadcn components                  | `@waypoint/shadcn-ui`       |
| Hooks                              | `@waypoint/hooks`           |
| Utilities                          | `@waypoint/utils`           |

## Data providers

`getProviders` from `server/providers.ts` gives the places and trips providers to pages and actions on the server. Only mocks exist so far. It makes them once and keeps them on `globalThis`, so trips created in development survive hot reloads, until the server restarts. A change to `@waypoint/mocks`, such as its sample data, makes them again on the next request, with no restart. That also drops the trips created so far.

Under `next dev`, the `waypoint-mock-scenarios` cookie makes chosen mock calls fail ([ADR 0025](../../docs/adr/0025-mock-scenarios-chosen-by-a-cookie.md), proposed). Set it in the browser's developer tools to a JSON list of scenario names, such as `["places-down","trip-changed"]`, and delete it to stop. The scenarios are listed in the [mocks README](../../packages/mocks/README.md#scenarios). Unknown names are ignored. A value that is not a JSON list of names appears as a warning in the dev server's output. A production build ignores the cookie.

## Routes

A route file may re-export a page from a feature package. Declare route config in the route file itself. `@waypoint/trips` below is an example and does not exist yet.

```tsx
// app/trips/page.tsx
export { TripsPage as default } from "@waypoint/trips/trips-page";

export const instant = true;
```

`instant` needs `cacheComponents` enabled in `next.config.js`, which is not done yet.
