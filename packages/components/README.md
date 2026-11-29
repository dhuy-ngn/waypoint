# @waypoint/components

Shared components built on `@waypoint/shadcn-ui`. shadcn also puts the composed parts of its blocks here.

## Usage

Each file in `src/`, except a test, is its own entry point. For example, `src/trip-card.tsx` is imported like this:

```tsx
import { TripCard } from "@waypoint/components/trip-card";
```

Only `.tsx` files directly under `src/` match this pattern. Do not add an `index.tsx`.

## Rules

- Import UI pieces from `@waypoint/shadcn-ui/components/*`. `@waypoint/shadcn-ui` must not import from this package.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
