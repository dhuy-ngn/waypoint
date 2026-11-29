# Waypoint

A trip planner where each trip has its own dashboard of widgets. It is frontend-first, with mock data behind shared contracts. A backend on AWS comes later.

**Status:** early development. The foundation exists, but the features do not. Check that a package, tool, or script exists before relying on it.

## Commands

Run from the repository root. Needs Node.js 26.13+ and pnpm 12.16.1.

| Command | Use |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev:web` | Run the web app on port 3000 |
| `pnpm lint` | Lint with Biome |
| `pnpm check-types` | Check types and the `components.json` copies |
| `pnpm test` | Run tests through Turborepo |
| `pnpm build` | Build |

Before calling a change done, run what CI runs, in this order: `pnpm lint`, `pnpm check-types`, `pnpm test`, `pnpm build`. If a step fails or you skip it, say so.

## Layout

| Path | Contents |
|---|---|
| `apps/web` | Next.js app that composes the packages |
| `packages/ui` | shadcn components and the shared `globals.css` only |
| `packages/components` | Shared components built on `@waypoint/ui` |
| `packages/hooks` | React hooks |
| `packages/utils` | Utilities |
| `packages/vitest-config` | Shared Vitest config and coverage reports |
| `packages/typescript-config` | Shared TypeScript config |
| `packages/math` | Starter template example, unused by the app |
| `docs/adr` | Architecture decision records |

## Rules that always apply

- Feature UI, business logic, hooks, and utilities go in packages. `apps/web` only connects them to Next.js.
- Packages never import from an app.
- Among packages, only feature packages may use Next.js, limited to `next/link`, `next/image`, and `next/navigation` ([ADR 0011](docs/adr/0011-nextjs-apis-in-feature-packages.md)).
- The itinerary entity is `Waypoint`: an ordered item inside a `Day` of a `Trip`. Do not call it a stop.
- Out of scope for now: booking and payments, offline mode, and a native mobile app.
- Before writing Next.js code, follow [apps/web/AGENTS.md](apps/web/AGENTS.md).

## Topic rules

These live in `.claude/rules/`. A file with `paths` frontmatter applies when you work on matching files. Read it first if you are planning or creating such files.

| File | Covers |
|---|---|
| `architecture.md` | Package boundaries, contracts, ADRs |
| `code-quality.md` | TypeScript, linting, errors, dependencies |
| `testing.md` | Vitest setup and what to test |
| `ui.md` | shadcn, styling, accessibility, UI states |
| `git.md` | Commits and pull requests |

## Keeping docs current

When a change makes a README, an ADR, or these rules wrong, update it in the same change.
