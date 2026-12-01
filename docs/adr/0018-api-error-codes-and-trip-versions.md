# 0018. API error codes and trip versions

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

A broad code such as `CONFLICT` does not say what happened. Two people will also use Waypoint, and one person's change must not silently replace the other's. Both designs follow [ADR 0019](0019-http-standards-and-waypoint-api-rules.md).

## Considered options

For errors:

1. Broad codes only.
2. A broad code and a specific reason on each error.
3. One specific code on each error, with an HTTP status for each code.

For edits:

1. The last save wins.
2. One version for each trip (optimistic locking).
3. A version for each waypoint and other part. Not discussed, listed for comparison.
4. Compare last-changed times instead of versions. Not discussed, listed for comparison.

## Decision outcome

Option 3 for errors, and option 2 for edits, so that the app can say what went wrong and no change is lost without notice.

Why the other options were rejected:

- Broad codes only: causes cannot be told apart.
- A code and a reason: two fields say what one specific code and its status can.
- Last save wins: changes can be lost.
- A version for each part: it has more versions to track and check.
- Last-changed times: two changes can get the same time, and clocks can differ.

### Error codes

An `ApiError` has one specific `code`, such as `TRIP_NOT_FOUND`, in `UPPER_SNAKE_CASE`, and an HTTP `status`, so the app can also handle errors by status.

Each API has its own definition in `contracts`, which maps the codes it can use to their statuses. The web app and a future API share it. It includes the codes that every API can use, and a code that several APIs use is defined once. An error is created from a definition, which limits its code and gives its status. Its `message` is optional help for developers, and defaults to the code.

With [ADR 0023](0023-openapi-as-the-api-contract.md), each contract that moves describes its API's codes in an OpenAPI file instead, which a backend in another language can use.

One central list of all codes was the other choice. It is simpler, but does not say which codes an API can use. Definitions per API follow [OpenAPI](https://spec.openapis.org/oas/latest.html), which lists responses for each operation and lets them share parts. [oRPC](https://orpc.dev/docs/error-handling), a TypeScript library, also declares errors per operation and lets them be reused. [tRPC](https://trpc.io/docs/server/error-handling) differs: its page describes one set of codes, each with a status. Using oRPC itself was not considered in depth, and `contracts` may depend only on `zod` ([ADR 0002](0002-separate-contracts-package.md)).

Every operation can fail with `INVALID_INPUT` (400), `UNAVAILABLE` (503, temporary) or `INTERNAL_ERROR` (500, unexpected fault). The others are:

| Operation                         | Not found                                 | Conflict or outdated                                            |
| --------------------------------- | ----------------------------------------- | --------------------------------------------------------------- |
| Trips: list                       |                                           |                                                                 |
| Trips: get                        | `TRIP_NOT_FOUND`                          |                                                                 |
| Trips: create                     | `DESTINATION_NOT_FOUND`                   |                                                                 |
| Trips: update                     | `TRIP_NOT_FOUND`, `DESTINATION_NOT_FOUND` | `TRIP_CHANGED`, `DAYS_HAVE_WAYPOINTS`, `BUDGET_CURRENCY_LOCKED` |
| Trips: archive or restore, delete | `TRIP_NOT_FOUND`                          | `TRIP_CHANGED`                                                  |
| Waypoints: add                    | `TRIP_NOT_FOUND`                          | `TRIP_CHANGED`                                                  |
| Waypoints: update, remove, move   | `TRIP_NOT_FOUND`, `WAYPOINT_NOT_FOUND`    | `TRIP_CHANGED`                                                  |
| Places: list                      |                                           |                                                                 |
| Places: get                       | `PLACE_NOT_FOUND`                         |                                                                 |
| Weather: forecast                 |                                           |                                                                 |
| Exchange rates: get               | `CURRENCY_NOT_FOUND`                      |                                                                 |

| Code                                                                            | Status | Meaning                                                      |
| ------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------ |
| `TRIP_NOT_FOUND`, `WAYPOINT_NOT_FOUND`, `PLACE_NOT_FOUND`, `CURRENCY_NOT_FOUND` | 404    | What the request is for does not exist.                      |
| `DESTINATION_NOT_FOUND`                                                         | 422    | The request refers to a destination that does not exist.     |
| `TRIP_CHANGED`                                                                  | 412    | The trip changed since the version the request was based on. |
| `DAYS_HAVE_WAYPOINTS`                                                           | 409    | Shortening the trip would remove days that have waypoints.   |
| `BUDGET_CURRENCY_LOCKED`                                                        | 409    | The budget currency cannot change once money has been spent. |

Each API's definition is part of its contract. It is added with that API, and mock and real versions keep to it. These are operation names for now: method names come with the contracts. [ADR 0016](0016-mock-errors-chosen-by-a-map.md) covers how mocks fail with these errors.

#### In HTTP, with the backend

An error response is a [problem detail](https://www.rfc-editor.org/rfc/rfc9457.html) with the media type `application/problem+json`:

```json
{
  "type": "/problems/trip-not-found",
  "title": "Trip not found",
  "status": 404,
  "code": "TRIP_NOT_FOUND"
}
```

- `type` is what the standard uses to identify a problem. Each code has one type, and each type one code. The app's real client reads `type`.
- `code` is a field that we add. `status` is the same as the response's status.
- An optional `detail` helps the caller fix the problem. It has no debugging details, and the app does not read information from it.
- Relative types, as above, are allowed, though the standard recommends absolute ones where possible. We have no domain for them yet.

### Trip version

Nobody is blocked from editing: a save is checked against the version it was based on.

- A trip has a text `etag` that stands for its version. The server provides it, and it changes with each saved change, including waypoint changes. The app sends it back unchanged and reads nothing into it. How the server makes it, such as from a number, is its own choice.
- It is a strong [entity tag](https://www.rfc-editor.org/rfc/rfc9110.html#name-etag), written as in the HTTP header, with its quotes. A weak one never matches `If-Match`.
- Every change to an existing trip, including delete, sends the `etag` it was based on. Without one, the input is invalid.
- If it is not the current one, the change is rejected with `TRIP_CHANGED` and nothing is saved. We do not try to detect that the same change was already saved.
- A real backend checks the `etag` and saves in one atomic step.
- After `TRIP_CHANGED`, the app loads the latest trip and lets the person decide. It does not retry or overwrite by itself.
- If the other person deleted the trip, the code is `TRIP_NOT_FOUND`.
- An open form keeps the `etag` it started from and its unsaved text, even if a newer trip is loaded. The app says that the trip changed and lets the person decide. It never puts a new `etag` on old form data.
- The app sends its own saves for a trip one at a time. Each waiting save uses the `etag` returned by the save before it, not one loaded from elsewhere. If a save fails, the rest wait.
- In HTTP, the server sends the `ETag` header and the app sends it back in `If-Match`. `If-Match` is checked only against the resource that the request targets. The backend's URLs must be designed so that a waypoint change is still checked against the trip's version. This is not designed yet.
- How the backend answers a missing `If-Match` is decided with it. [Status 428](https://www.rfc-editor.org/rfc/rfc6585.html#section-3) is made for this.

### Live updates, later

- A WebSocket will tell the other person's app that a trip changed. The app then loads the trip again through the normal API.
- Live updates do not replace the `etag` check: a message can arrive late or be missed.
- After the WebSocket reconnects, the app loads the latest trip, as messages may have been missed.
- A change message carries the new `etag`. The app ignores it if it matches the loaded trip, and otherwise loads the latest trip. An `etag` does not show which version is older, so a late message can cause an extra load. Deletion has its own message type.
- One reason to build this is to gain experience with WebSockets.
- It needs a shared backend and sign-in first. How the WebSocket is hosted is not decided, and needs its own decision.

### Not covered

- Live co-editing, where two people type in the same text and their changes merge, needs its own design.
- How shared notes are saved must be decided before they are built. If one version covers notes too, saving them automatically could often conflict with other edits.

## Consequences

### Positive

- One person's change cannot silently replace the other's.
- The app can explain what went wrong.
- The contract shows which errors each API can have.

### Negative

- Changes to different parts of a trip still conflict, such as to two different waypoints.
- The person may have to make their change again. Merging changes is not covered.
- Until live updates exist, nobody sees the other person's change until the trip is loaded again.
- Nothing stops code from using another API's definition, or declaring a shared code again with another status. Tests have to check each API.
- If a save works but its response is lost, trying again reports `TRIP_CHANGED`.
- Sharing a trip between two devices still needs a shared backend. This decision does not provide one.
