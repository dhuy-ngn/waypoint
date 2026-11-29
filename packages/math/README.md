# @repo/math

Example `add` and `subtract` functions from the starter template, with tests. The web app does not depend on this package.

## Usage

```ts
import { add } from "@repo/math/add";
import { subtract } from "@repo/math/subtract";
```

## Commands

From this directory:

```bash
pnpm build
pnpm dev
pnpm test
```

Tests import shared settings from `@repo/vitest-config`, which must be built first. Running `pnpm test` from the repository root handles that.
