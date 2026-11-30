# Waypoint

Waypoint is a trip planner where every trip gets its own dashboard. Plan your days, track your budget, and keep bookings, packing lists, and notes together, arranged the way you like.

> **Status:** early development. The project foundation is in place, but the features below are not built yet.

## Planned highlights

- **All your trips in one place:** see each trip's dates, countdown, status, and budget used, then filter and sort by status or date. Create, edit, archive, or delete trips.
- **Your own dashboard:** add, move, and resize widgets for each trip, with mouse or keyboard.
- **Drag-and-drop itinerary:** reorder waypoints or move them between days, with undo.
- **Budget tracking:** compare planned and actual spending across currencies.
- **Trip widgets:** weather, map, packing checklist, bookings, countdown, and more.
- **Markdown notes:** one editor for quick notes and your trip journal.
- **Built to cope with failures:** if one widget fails to load, the rest keep working.

Waypoint starts with mock data. Real weather, places, and exchange rates come later, followed by accounts and trip sharing. Booking and payments, offline mode, and a native mobile app are out of scope for now.

## Tech stack

| Area     | In use now                                       |
| -------- | ------------------------------------------------ |
| App      | Next.js 16, React 19, TypeScript                 |
| UI       | Tailwind CSS 4, shadcn/ui (Base UI), next-themes |
| Data     | Zod                                              |
| Monorepo | Turborepo, pnpm workspaces                       |
| Quality  | Vitest, Biome                                    |

**Planned:** Tiptap for notes (to be confirmed), Open-Meteo for weather, Frankfurter for exchange rates, and a separate REST API on AWS Lambda with CDK and Postgres, in a language not chosen yet, with its contract in OpenAPI.

## Getting started

You need Node.js 26.13 or later and pnpm 12.16.1. With nvm, run `nvm use` first.

```bash
pnpm install
pnpm dev:web
```

Open http://localhost:3000.

| Command                                        | What it does                                            |
| ---------------------------------------------- | ------------------------------------------------------- |
| `pnpm dev`                                     | Runs the web app and package watchers                   |
| `pnpm build` / `pnpm start`                    | Builds, then serves the web app                         |
| `pnpm lint`                                    | Checks lint, formatting, and missing READMEs            |
| `pnpm gen package` / `pnpm gen adr`            | Creates a package or a decision record                  |
| `pnpm check-types`                             | Checks types and shadcn config                          |
| `pnpm test`                                    | Runs tests                                              |
| `pnpm test:projects`                           | Runs tests with Vitest projects (add `:watch` to watch) |
| `pnpm report` / `pnpm view-report`             | Builds or opens the coverage report                     |
| `pnpm shadcn-ui:sync` / `pnpm shadcn-ui:check` | Updates or checks the `components.json` copies          |
| `pnpm shadcn-ui:update`                        | Adds and updates all shadcn components                  |

`test:projects` needs `@repo/vitest-config` to be built first.

## Project structure

The web app only connects packages to Next.js, so features can be built and tested on their own.

| Path                                                       | Contents                                                       |
| ---------------------------------------------------------- | -------------------------------------------------------------- |
| [`apps/web`](apps/web)                                     | Next.js app                                                    |
| [`packages/shadcn-ui`](packages/shadcn-ui)                 | Generated shadcn components and shared styles                  |
| [`packages/components`](packages/components)               | Shared components                                              |
| [`packages/constants`](packages/constants)                 | Constants shared across workspaces                             |
| [`packages/contracts`](packages/contracts)                 | Schemas and types shared with a future API                     |
| [`packages/hooks`](packages/hooks)                         | React hooks                                                    |
| [`packages/mocks`](packages/mocks)                         | A mock network that adds delays and failures to mock providers |
| [`packages/utils`](packages/utils)                         | Utilities                                                      |
| [`packages/vitest-config`](packages/vitest-config)         | Shared test setup and coverage reports                         |
| [`packages/typescript-config`](packages/typescript-config) | Shared TypeScript settings                                     |

## Decisions

Architecture decisions are recorded in [`docs/adr`](docs/adr). The planned build order is in [`docs/roadmap.md`](docs/roadmap.md).
