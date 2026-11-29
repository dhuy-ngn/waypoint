# 0013. Drag and drop library

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Drag and drop is used in two places: the dashboard widget grid ([ADR 0007](0007-widget-registry-for-trip-dashboard.md)), and the itinerary, where waypoints are reordered within a day and moved between days. Both must work with a keyboard.

## Considered options

Only dnd-kit was discussed during initial planning. The others were added for comparison. Versions and release dates are from the npm registry on 2026-11-29. None of these options has been tried in this repository.

1. `@dnd-kit/react`: the newer dnd-kit API. Version 0.5.3, released 2026-10-31.
2. `@dnd-kit/core`: the older dnd-kit API. Version 6.3.1, released 2024-12-05.
3. Pragmatic drag and drop (`@atlaskit/pragmatic-drag-and-drop`): version 4.0.0, released 2026-09-24.
4. `@hello-pangea/dnd`: version 18.0.1, released 2025-02-09.

## Decision outcome

Proposed: option 1, `@dnd-kit/react`. It is built for sortable lists, including moving items between lists, and the latest release lists React 19 as a supported peer. It is still below version 1.0.

Why the other options are not proposed:

- `@dnd-kit/core`: it has had no release since December 2024, so it is a weak base for new code.
- Pragmatic drag and drop: it is built on the browser's native drag and drop, so keyboard users need alternative controls that we would build ourselves.
- `@hello-pangea/dnd`: it is made for lists, which does not suit a widget grid.

Before accepting this ADR, build a small trial that shows:

- Waypoints moving within a day and between days, including into an empty day.
- The same moves using only a keyboard, with useful screen reader announcements.
- A failed save putting the waypoint back.
- Moving widgets on a grid.
- It works with the app's React and Next.js versions.

If the trial fails, compare `@dnd-kit/core` and Pragmatic drag and drop with the same list.

Still open:

- How widgets are resized. Choosing a drag and drop library does not settle this. Compare custom resize controls with a grid layout library, and require keyboard support from either.

## Consequences

### Positive

- One library may serve both the itinerary and the widget grid.

### Negative

- Releases below 1.0 can include breaking changes, so upgrades need care.
- Examples written for `@dnd-kit/core` do not apply directly to `@dnd-kit/react`.
- Keyboard behavior and announcements still need to be tested in our own UI.
