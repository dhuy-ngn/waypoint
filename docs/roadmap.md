# Roadmap

The planned build order. There are no dates. Each phase should end with something that can be shown working.

This is a plan, not a record of decisions. Check [the decision records](adr) for what is settled, and note that **Proposed** ones can still change.

| Phase | Focus | Main work | Decisions |
|---|---|---|---|
| 0 | Foundation | Monorepo, shared config, tests, CI, package and ADR generators | [0001](adr/0001-record-architecture-decisions.md), [0004](adr/0004-package-scaffolding-turbo-gen.md) |
| 1 | Contracts and mocks | Schemas, interfaces, mock providers, provider factory | [0002](adr/0002-separate-contracts-package.md), [0003](adr/0003-contract-first-mock-first.md), [0005](adr/0005-waypoint-as-core-entity.md), [0015](adr/0015-uuid-v7-for-waypoint-ids.md), [0016](adr/0016-mock-errors-chosen-by-a-map.md), [0017](adr/0017-schemas-from-external-services.md), [0018](adr/0018-api-error-codes-and-trip-versions.md), [0019](adr/0019-http-standards-and-waypoint-api-rules.md) |
| 2 | UI foundation | Theme, app shell, shared components, Storybook | [0006](adr/0006-web-app-as-composition-layer.md) |
| 3 | Trips overview | Trip list, create and edit forms, loading, empty, and error states | |
| 4 | Trip dashboard | Drag and drop trial, widget registry, grid, saved layouts | [0007](adr/0007-widget-registry-for-trip-dashboard.md), [0013](adr/0013-drag-and-drop-library.md) |
| 5 | Itinerary | Moving waypoints within and between days, optimistic updates, rollback, undo | [0013](adr/0013-drag-and-drop-library.md) |
| 6 | Widgets and caching | Trip widgets with mock data, Markdown notes, per-widget caching | [0008](adr/0008-markdown-notes-with-shared-editor.md), [0009](adr/0009-per-widget-resilience-and-caching.md) |
| 7 | Real providers | Weather, exchange rates, and places, with timeouts and fallbacks. Each service is chosen earlier, before its contract | [0009](adr/0009-per-widget-resilience-and-caching.md), [0017](adr/0017-schemas-from-external-services.md) |
| 8 | Quality pass | End-to-end and accessibility tests, performance budgets, error and performance monitoring | |
| 9 | Backend on AWS | One vertical slice first, then the other endpoints and authentication, with HTTP error responses and an OpenAPI description | [0010](adr/0010-aws-backend-for-full-stack-phase.md), [0019](adr/0019-http-standards-and-waypoint-api-rules.md) |
| 10 | Optional extras | Trip sharing, real-time collaboration, cache refresh through webhooks | |

Phase 0 is done. Phase 1 is in progress.
