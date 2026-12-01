# @waypoint/test-utils

Setup and helpers that tests in more than one workspace share. Only tests and test configs import it, so it is always a dev dependency.

## Usage

Each `.ts` file directly in `src/` is its own entry point, imported as `@waypoint/test-utils/<file name>`. Do not add an `index.ts`.

### React setup

`react-setup` removes what each test rendered with Testing Library. Testing Library does this by itself only when Vitest globals are on, and the shared Vitest configs turn them off. Without it, a test can find elements that an earlier test left behind.

A workspace that renders React in its tests lists it in `setupFiles`, and adds `@testing-library/react`, `@testing-library/dom`, and this package as dev dependencies, at the versions used here:

```ts
// vitest.config.ts
import { uiConfig } from "@waypoint/vitest-config/ui";
import { defineProject, mergeConfig } from "vitest/config";

export default mergeConfig(
  uiConfig,
  defineProject({
    test: { setupFiles: ["@waypoint/test-utils/react-setup"] },
  }),
);
```

## What belongs here

Setup files, and helpers that tests in several places need. Add a helper here only once it is needed a third time; until then, repeat it in each test file. Helpers that only one package's tests use stay in those test files.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Never import it from code that is not a test.

## Testing

```bash
pnpm --filter @waypoint/vitest-config build
pnpm --filter @waypoint/test-utils test
```
