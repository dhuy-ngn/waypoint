# @waypoint/utils

Shared utilities.

## Usage

Each file in `src/` is its own entry point.

```ts
import { cn } from "@waypoint/utils/cn";

cn("px-2 py-1", isActive && "bg-primary");
```

`cn` joins class names and resolves conflicting Tailwind classes. It re-exports the [`cn`](https://github.com/shadcn-ui/cn) package.

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
