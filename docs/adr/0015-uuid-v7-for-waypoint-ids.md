# 0015. UUID v7 for Waypoint IDs

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Contracts need one format for the IDs of the things Waypoint creates, such as trips and waypoints. A real backend and the mocks must both follow it ([ADR 0003](0003-contract-first-mock-first.md)).

## Considered options

1. Any non-empty string.
2. UUID v4, which is random.
3. UUID v7, which starts with a timestamp.

## Decision outcome

Option 3, because the ID carries the time it was made.

- IDs that Waypoint creates are UUID v7, written in lowercase so that each has one spelling.
- IDs from outside services, such as place IDs, keep their own format. Any non-empty string is accepted.
- Do not read business data from an ID. A value such as a creation time gets its own field when it is needed.
- Do not order waypoints by ID. Their order is their position in the day.

Why the other options were rejected:

- Any non-empty string: it does not set a format.
- UUID v4: it carries no time.

## Consequences

### Positive

- Zod validates the format, and Node.js 26.13 generates it with `randomUUIDv7` from `node:crypto`, so no new dependency is needed.
- IDs made at different times sort roughly by time, which can help database indexes. This has not been measured.

### Negative

- Anyone who sees an ID can read roughly when it was made. Knowing an ID must never be enough to get access.
- IDs made in quick succession are not always in order: this was seen in a test with Node.js 26.13.1.
- Generating IDs in a browser has not been looked into.
