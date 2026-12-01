# web

The Waypoint web app, built with Next.js.

From the repository root:

```bash
pnpm dev:web
```

Then open http://localhost:3000.

## Where code goes

This app only composes packages and connects them to Next.js. See [ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md) and [ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md).

| Code                               | Location               |
| ---------------------------------- | ---------------------- |
| Routes, route config, and metadata | `app/`                 |
| Pages and feature UI               | Feature packages       |
| App wiring, such as providers      | `components/`          |
| Data providers and today's date    | `@waypoint/providers`  |
| Shared components                  | `@waypoint/components` |
| shadcn components                  | `@waypoint/shadcn-ui`  |
| Hooks                              | `@waypoint/hooks`      |
| Utilities                          | `@waypoint/utils`      |

## Data providers

Pages and Server Actions get their providers and today's date from [`@waypoint/providers`](../../packages/providers/README.md), which also explains the mock scenarios cookie.

## Routes

| Route    | Files                                                                             |
| -------- | --------------------------------------------------------------------------------- |
| `/trips` | `@waypoint/trips/page` and `@waypoint/trips/loading`, with `app/trips/actions.ts` |

A route file passes today's date, paths, and Server Actions into a page from a feature package. The trips page is a Client Component that reads the URL with `useSearchParams`, so it loads trips through `listTrips` in `app/trips/actions.ts`, which calls the providers on the server. The route calls `connection()`, so that it renders for each request, and today's date is not the date of the build. A file that needs none of these re-exports the package's default export, as `app/trips/loading.tsx` does with `export { default } from "@waypoint/trips/loading"`. Declare route config, such as `instant`, in the route file itself. `instant` needs `cacheComponents` enabled in `next.config.js`, which is not done yet.

`app/error.tsx` catches what any page throws. It re-exports `@waypoint/components/error`, which shows a "Try again" button.
