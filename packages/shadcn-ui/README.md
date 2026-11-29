# @waypoint/shadcn-ui

shadcn components and the shared stylesheet. Nothing hand-written belongs here apart from theme changes in `globals.css`. See [ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md) and [ADR 0014](../../docs/adr/0014-generated-shadcn-ui-package.md).

Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Usage

```tsx
import { Button } from "@waypoint/shadcn-ui/components/button";
```

An app imports the stylesheet from its own global CSS file:

```css
@import "@waypoint/shadcn-ui/globals.css";
```

The app also declares `@source` paths so Tailwind scans the app and `@waypoint/components`. See [apps/web/app/globals.css](../../apps/web/app/globals.css).

## Adding a component

From this directory:

```bash
pnpm dlx shadcn@latest add <name>
```

The CLI writes components here and hooks to `@waypoint/hooks`. Composed parts of shadcn blocks go to `@waypoint/components`.

After each `add`:

1. Replace `from "cn"` with `from "@waypoint/utils/cn"` in the new files.
2. If the CLI added `cn` to this package's dependencies, remove it. `@waypoint/utils` provides it.

## Configuration

`components.json` here is the source for every other copy. Edit only this one, then run `pnpm shadcn-ui:sync` from the repository root. `pnpm shadcn-ui:check` fails if a copy is out of date.

The CLI also relies on the `paths` entries in `tsconfig.json`, which the sync does not cover.
