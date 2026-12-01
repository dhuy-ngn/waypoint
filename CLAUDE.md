# Waypoint

A trip planner where each trip has its own dashboard of widgets. It is frontend-first, with mock data behind shared contracts. A backend on AWS comes later.

**Status:** early development. The foundation exists, but the features do not. Check that a package, tool, or script exists before relying on it.

## Commands

Run from the repository root. Needs Node.js 26.13+ (with nvm, `nvm use`) and pnpm 12.16.1.

| Command                             | Use                                           |
| ----------------------------------- | --------------------------------------------- |
| `pnpm install`                      | Install dependencies                          |
| `pnpm dev:web`                      | Run the web app on port 3000                  |
| `pnpm lint`                         | Check lint, format, import order, and READMEs |
| `pnpm gen package` / `pnpm gen adr` | Create a package or an ADR                    |
| `pnpm check-types`                  | Check types and the `components.json` copies  |
| `pnpm test`                         | Run tests through Turborepo                   |
| `pnpm build`                        | Build                                         |

Git ignores the code generated from `packages/contracts/openapi.yaml`. `pnpm install` and the Turborepo tasks generate it. After changing the contract or switching branches, run `pnpm --filter @waypoint/contracts generate`.

Before calling a change done, run what CI runs, in this order: `pnpm lint`, `pnpm check-types`, `pnpm test`, `pnpm build`. If a step fails or you skip it, say so.

## Checking changes in the running app

- `next dev` records its process ID and URL in `apps/web/.next/dev/lock`. If a dev server is already running, use it. Do not stop it or start another. The file alone does not prove that one is running.
- Browser warnings and errors appear in the dev server's terminal output. A server that you did not start may keep its output where you cannot read it.
- Passing checks do not show that a page works. For UI changes, also check the running app, or say that you did not.

## Layout

| Path                         | Contents                                                |
| ---------------------------- | ------------------------------------------------------- |
| `apps/web`                   | Next.js app that composes the packages                  |
| `packages/shadcn-ui`         | Generated shadcn components and the shared styles only  |
| `packages/components`        | Shared components built on `@waypoint/shadcn-ui`        |
| `packages/constants`         | Constants shared by more than one workspace             |
| `packages/contracts`         | Zod schemas, types, and errors shared with a future API |
| `packages/mocks`             | Mock providers. So far, places and sample trips         |
| `packages/providers`         | Chooses mock or real providers; today's date            |
| `packages/hooks`             | React hooks                                             |
| `packages/utils`             | Utilities                                               |
| `packages/trips`             | Everything only about trips: logic, later UI and pages  |
| `packages/test-utils`        | Setup and helpers shared by tests, such as React setup  |
| `packages/vitest-config`     | Shared Vitest config and coverage reports               |
| `packages/typescript-config` | Shared TypeScript config                                |
| `docs/adr`                   | Architecture decision records                           |

## Rules that always apply

- Feature UI, business logic, hooks, and utilities go in packages. `apps/web` only connects them to Next.js.
- A feature package is its route folder: `packages/trips/src/` is `app/trips/`, and the app's route files only re-export it ([ADR 0026](docs/adr/0026-feature-packages-own-their-routes.md), proposed).
- Packages never import from an app.
- Packages may use Next.js, including caching ([ADR 0012](docs/adr/0012-nextjs-apis-in-all-packages.md)).
- The itinerary entity is `Waypoint`: an ordered item inside a `Day` of a `Trip`. Do not call it a stop.
- Out of scope for now: booking and payments, offline mode, and a native mobile app.
- Before writing Next.js code, in an app or a package, follow [apps/web/AGENTS.md](apps/web/AGENTS.md). From the repository root, the bundled docs are in `apps/web/node_modules/next/dist/docs/`. Where they differ from nextjs.org posts or what you remember, follow them.

## Topic rules

These live in `.claude/rules/`. A file with `paths` frontmatter applies when you work on matching files. Read it first if you are planning or creating such files.

| File              | Covers                                    |
| ----------------- | ----------------------------------------- |
| `workflow.md`     | Small steps, diagrams, changing decisions |
| `architecture.md` | Package boundaries, contracts, ADRs       |
| `code-quality.md` | TypeScript, linting, errors, dependencies |
| `testing.md`      | Vitest setup and what to test             |
| `ui.md`           | shadcn, styling, accessibility, UI states |
| `git.md`          | Commits and pull requests                 |

## Keeping docs current

When a change makes a README, an ADR, or these rules wrong, update it in the same change.
