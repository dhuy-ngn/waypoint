# @waypoint/components

Shared components built on `@waypoint/ui`. shadcn also puts the composed parts of its blocks here.

## Usage

Each file in `src/` is its own entry point. For example, `src/trip-card.tsx` is imported like this:

```tsx
import { TripCard } from "@waypoint/components/trip-card";
```

Only `.tsx` files directly under `src/` match this pattern. `src/index.ts` is a placeholder.

## Rules

- Import UI pieces from `@waypoint/ui/components/*`. `@waypoint/ui` must not import from this package.
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)) or from `next/*` ([ADR 0011](../../docs/adr/0011-nextjs-apis-in-feature-packages.md)). Receive framework behavior through props or providers.

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
