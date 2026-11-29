# @waypoint/utils

Shared utilities.

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)) or from `next/*` ([ADR 0011](../../docs/adr/0011-nextjs-apis-in-feature-packages.md)).

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
