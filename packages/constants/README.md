# @waypoint/constants

Constants shared by more than one workspace.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/constants/<file name>`. Test files are not. Do not add an `index.ts`.

## Rules

- Add a value here when more than one workspace needs it. A value used in one place stays beside its code.
- Name constants in `UPPER_SNAKE_CASE`.
- Validation limits that belong to a contract stay in `contracts`: beside their code, or in `contracts/src/constants.ts` when several of its files use them. It cannot import this package, because it depends only on `zod` ([ADR 0002](../../docs/adr/0002-separate-contracts-package.md)).
- Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

No tests are set up yet. To add them, add a Vitest config and a `test` script, then add this package's `test` task to `merge-blob-reports` in [vitest-config/turbo.json](../vitest-config/turbo.json).
