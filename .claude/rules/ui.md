---
paths:
  - "apps/**/*.{tsx,css}"
  - "packages/{shadcn-ui,components,hooks}/**"
  - "**/components.json"
---

# UI

## shadcn

- `packages/shadcn-ui` holds every shadcn component (Base UI), generated and not edited by hand ([ADR 0014](../../docs/adr/0014-generated-shadcn-ui-package.md)). Put custom components and wrappers in `packages/components`.
- Update with `pnpm shadcn-ui:update`, then follow the review steps in the package [README](../../packages/shadcn-ui/README.md). Run it only when asked. It overwrites all components.
- `use-mobile.ts` and `use-highlighted-code.ts` in `packages/hooks`, and `highlighter.tsx` in `packages/utils`, are generated too.
- `packages/shadcn-ui` must not import from `packages/components`.
- Edit only `packages/shadcn-ui/components.json`, then run `pnpm shadcn-ui:sync`.

## Styling

- Use Tailwind CSS 4. Theme tokens come from `packages/shadcn-ui/src/styles`. Make theme changes in `theme.css`, not in `globals.css`. Do not duplicate tokens in app CSS.
- Use theme tokens instead of hard-coded colors.
- Join class names with `cn` from `@waypoint/utils/cn`.
- If a new package contains Tailwind classes, add an `@source` path for it in `apps/web/app/globals.css`.

## Requirements for feature UI

- Support light and dark themes and responsive layouts.
- Everything works with a keyboard, including drag and drop.
- Announce drag-and-drop changes to screen readers.
- Use semantic elements and give every control an accessible name.
- Provide loading, empty, and error states, and handle errors the same way across the app.

## Planned behavior

These come from proposed ADRs. Check their status before building on them.

- Each widget has its own loading state, error boundary, timeout, and fallback ([ADR 0009](../../docs/adr/0009-per-widget-resilience-and-caching.md)).
- Each widget registers its schema, default size, and data needs ([ADR 0007](../../docs/adr/0007-widget-registry-for-trip-dashboard.md)).
- Notes use one shared editor that stores plain Markdown and lives outside `packages/shadcn-ui`. Read-only views sanitize their output ([ADR 0008](../../docs/adr/0008-markdown-notes-with-shared-editor.md)).
