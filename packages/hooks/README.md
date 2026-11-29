# @waypoint/hooks

Shared React hooks, including those installed by shadcn.

## Usage

Each file in `src/` is its own entry point. For example, `src/use-mobile.ts` is imported like this:

```tsx
import { useIsMobile } from "@waypoint/hooks/use-mobile";
```

The package has only a placeholder `src/index.ts` so far; `use-mobile` appears once a shadcn component that needs it is added. Only `.ts` files match the export pattern.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
