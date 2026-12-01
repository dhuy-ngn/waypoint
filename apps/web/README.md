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

Each feature package is a route folder, and the app's route files only re-export it ([ADR 0026](../../docs/adr/0026-feature-packages-own-their-routes.md), proposed):

| Route    | Package           | Route files                             |
| -------- | ----------------- | --------------------------------------- |
| `/trips` | `@waypoint/trips` | `page.tsx`, `loading.tsx`, `layout.tsx` |

```tsx
// app/trips/page.tsx
export { default, metadata } from "@waypoint/trips/page";
```

Declare route config, such as `instant`, in the app's route file itself. `instant` needs `cacheComponents` enabled in `next.config.js`, which is not done yet.

`app/error.tsx` catches what any page throws. It re-exports `@waypoint/components/error`, which shows a "Try again" button.
