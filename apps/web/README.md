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
| Shared components                  | `@waypoint/components`      |
| shadcn components                  | `@waypoint/shadcn-ui`       |
| Hooks                              | `@waypoint/hooks`           |
| Utilities                          | `@waypoint/utils`           |

## Routes

A route file may re-export a page from a feature package. Declare route config in the route file itself. `@waypoint/trips` below is an example and does not exist yet.

```tsx
// app/trips/page.tsx
export { TripsPage as default } from "@waypoint/trips/trips-page";

export const instant = true;
```

`instant` needs `cacheComponents` enabled in `next.config.js`, which is not done yet.
