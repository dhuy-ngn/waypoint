# 0018. API error reasons and trip versions

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

An error code alone does not say what happened: a `CONFLICT` can have several causes. Two people will also use Waypoint, and one person's change must not silently replace the other's.

## Considered options

1. Error codes only, and the last save wins.
2. A reason on each error, and one lock version for each trip (optimistic locking).
3. A reason on each error, and a version for each waypoint and other part. Not discussed, listed for comparison.
4. Compare last-changed times instead of versions. Not discussed, listed for comparison.

## Decision outcome

Option 2, so that the app can say what went wrong and no change is lost without notice.

Why the other options were rejected:

- Codes only, last save wins: causes cannot be told apart, and changes can be lost.
- A version for each part: it has more versions to track and check.
- Last-changed times: two changes can get the same time, and clocks can differ.

### Error reasons

`ApiError` gets a `reason` beside its `code`. Every operation can reject with `INVALID_INPUT`, `UNAVAILABLE` (temporary) or `INTERNAL_ERROR` (unexpected fault). For these, the reason is the same as the code. The others are:

| Operation | `NOT_FOUND` reasons | `CONFLICT` reasons |
|---|---|---|
| Trips: list | | |
| Trips: get | `TRIP_NOT_FOUND` | |
| Trips: create | `DESTINATION_NOT_FOUND` | |
| Trips: update | `TRIP_NOT_FOUND`, `DESTINATION_NOT_FOUND` | `TRIP_CHANGED`, `DAYS_HAVE_WAYPOINTS`, `BUDGET_CURRENCY_LOCKED` |
| Trips: archive or restore, delete | `TRIP_NOT_FOUND` | `TRIP_CHANGED` |
| Waypoints: add | `TRIP_NOT_FOUND` | `TRIP_CHANGED` |
| Waypoints: update, remove, move | `TRIP_NOT_FOUND`, `WAYPOINT_NOT_FOUND` | `TRIP_CHANGED` |
| Places: search | | |
| Places: get | `PLACE_NOT_FOUND` | |
| Weather: forecast | | |
| Exchange rates: get | `CURRENCY_NOT_FOUND` | |

- `DAYS_HAVE_WAYPOINTS`: shortening the trip would remove days that have waypoints.
- `BUDGET_CURRENCY_LOCKED`: the budget currency cannot change once money has been spent.

Each API's map is part of its contract. It is added with that API, and mock and real versions keep to it. These are operation names for now: method names come with the contracts. [ADR 0016](0016-mock-errors-chosen-by-a-map.md) covers how mocks fail with these errors.

### Lock version

Nobody is blocked from editing: a save is checked against the version it was based on.

- A trip has a whole-number `lockVersion`. It starts at 1 and goes up by 1 with each saved change, including waypoint changes.
- Every change to an existing trip, including delete, sends the version it was based on.
- If that is not the current version, the change is rejected with `TRIP_CHANGED` and nothing is saved.
- A real backend checks the version and saves in one atomic step.
- After `TRIP_CHANGED`, the app loads the latest trip and lets the person decide. It does not retry or overwrite by itself.
- If the other person deleted the trip, the reason is `TRIP_NOT_FOUND`.
- An open form keeps the version it started from and its unsaved text, even if a newer trip is loaded. The app says that the trip changed and lets the person decide. It never puts the new version on old form data.
- The app sends its own saves for a trip one at a time. Each waiting save uses the version returned by the save before it, not one loaded from elsewhere. If a save fails, the rest wait.

### Live updates, later

- A WebSocket will tell the other person's app that a trip changed. The app then loads the trip again through the normal API.
- Live updates do not replace the version check: a message can arrive late or be missed.
- After the WebSocket reconnects, the app loads the latest trip, as messages may have been missed.
- A change message carries the new version. The app ignores a version that it has already loaded, or an older one. Deletion has its own message type.
- One reason to build this is to gain experience with WebSockets.
- It needs a shared backend and sign-in first. How the WebSocket is hosted is not decided, and needs its own decision.

### Not covered

- Live co-editing, where two people type in the same text and their changes merge, needs its own design.
- How shared notes are saved must be decided before they are built. If one version covers notes too, saving them automatically could often conflict with other edits.

## Consequences

### Positive

- One person's change cannot silently replace the other's.
- The app can explain what went wrong.

### Negative

- Changes to different parts of a trip still conflict, such as to two different waypoints.
- The person may have to make their change again. Merging changes is not covered.
- Until live updates exist, nobody sees the other person's change until the trip is loaded again.
- If a save works but its response is lost, trying again reports `TRIP_CHANGED`.
- Sharing a trip between two devices still needs a shared backend. This decision does not provide one.
