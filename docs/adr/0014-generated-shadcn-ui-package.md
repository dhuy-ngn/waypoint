# 0014. A generated `shadcn-ui` package

- Status: Accepted
- Date: 2026-11-29

## Context and problem statement

The package for shadcn components was named `@waypoint/ui`, which suggests a UI package that the project writes and maintains itself. Its components come from the shadcn CLI, and there is no plan to edit them by hand. This needs deciding what the package is called, how it is maintained, and which components it holds.

## Considered options

Maintenance:

1. Add components as needed, edit them by hand, and merge upstream changes one component at a time.
2. Treat the components as generated: add all of them, and replace them with the latest version with one command.

Name:

1. Keep `@waypoint/ui`.
2. Rename to `@waypoint/shadcn-ui`.

## Decision outcome

Option 2 for both. With no hand edits, replacing the components does not lose any of our own work, and the name says where the code comes from.

Why the other options were rejected:

- Adding as needed and merging by hand: it takes more care on every update, to protect edits that are not planned. It does keep fewer components and dependencies.
- Keeping `@waypoint/ui`: the name does not show that the code is generated.

This replaces the name `@waypoint/ui` in [ADR 0006](0006-web-app-as-composition-layer.md) and later records. The rest of ADR 0006 still applies.

Rules:

- The package is in `packages/shadcn-ui`.
- Components are not edited by hand. The only changes to generated code are those the update steps make, such as fixing the `cn` import.
- Wrappers and changes in behavior go in `@waypoint/components`.
- The CLI also writes files into other packages, such as hooks. Those files follow the same rules.
- Updates are run by hand on a branch and reviewed before merging.
- Theme changes are kept in `theme.css`, which updates do not overwrite.
- `pnpm shadcn-ui:update` adds and updates the components.
- Biome does not lint generated files. Type checks still cover them.

## Consequences

### Positive

- Updating does not require merging our own edits.
- It is clear which code comes from shadcn.

### Negative

- The project carries components and dependencies it may never use.
- An update can change how components look or behave, or break code that uses them. Passing checks do not catch every such change.
- Fixing a problem in a component means wrapping it, or waiting for a fix from shadcn.
- The update command does not remove components that shadcn drops or renames.
- A generated file outside `packages/shadcn-ui` may need changes to that package's settings and to the Biome ignore list.
