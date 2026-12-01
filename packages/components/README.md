# @waypoint/components

Shared components built on `@waypoint/shadcn-ui`. shadcn also puts the composed parts of its blocks here.

## Usage

Each file in `src/` is its own entry point. For example, `src/trip-card.tsx` is imported like this:

```tsx
import { TripCard } from "@waypoint/components/trip-card";
```

Only `.tsx` files directly under `src/` match this pattern. Do not add an `index.tsx`.

## Rules

- Import UI pieces from `@waypoint/shadcn-ui/components/*`. `@waypoint/shadcn-ui` must not import from this package.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Page error

`@waypoint/components/error` is a Client Component, the default export, that shows that a page did not load, with a "Try again" button that calls the `retry` it is given. An app's `error.tsx` re-exports it with `export { default }`, so that errors look and sound the same across the app. Screen readers announce it when it appears.

## Testing

Tests use jsdom and Testing Library, with the shared React setup from `@waypoint/test-utils`.

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/components test
```
