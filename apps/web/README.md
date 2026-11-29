# web

The Waypoint web app, built with Next.js.

From the repository root:

```bash
pnpm dev:web
```

Then open http://localhost:3000.

## Where code goes

This app only composes packages and connects them to Next.js. See [ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md).

| Code | Location |
|---|---|
| Routes | `app/` |
| App wiring, such as providers | `components/` |
| Shared components | `@waypoint/components` |
| shadcn components | `@waypoint/ui` |
| Hooks | `@waypoint/hooks` |
| Utilities | `@waypoint/utils` |
