# @waypoint/vitest-config

Shared Vitest settings and the coverage report scripts.

## Exports

| Import                           | Export         | Use                                                         |
| -------------------------------- | -------------- | ----------------------------------------------------------- |
| `@waypoint/vitest-config/shared` | `sharedConfig` | Base settings with globals enabled; used by the root config |
| `@waypoint/vitest-config/base`   | `baseConfig`   | Blob reporter and Istanbul coverage                         |
| `@waypoint/vitest-config/ui`     | `uiConfig`     | `baseConfig` with a jsdom environment                       |

## Usage

In a package's `vitest.config.ts`:

```ts
import { uiConfig } from "@waypoint/vitest-config/ui";

export default uiConfig;
```

Exports point to `dist/`, so build this package first. The root `test` and `check-types` tasks do this automatically.

## Coverage reports

From the repository root, `pnpm report` runs the tests and merges their coverage into `packages/vitest-config/coverage/report`. `pnpm view-report` also opens it, using the macOS `open` command.

When a package gains tests, add its `test` task to the `merge-blob-reports` dependencies in [turbo.json](turbo.json). They are listed by name. `pnpm gen package` does this for a new package with tests.
