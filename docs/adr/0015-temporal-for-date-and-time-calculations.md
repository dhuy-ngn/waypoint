# 0015. Temporal for date and time calculations

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Waypoint calculates with calendar dates, and will need to convert local times between time zones. We do not want to write that arithmetic ourselves. [ADR 0002](0002-separate-contracts-package.md) lets `@waypoint/contracts`, where the date calculations live, depend only on `zod`.

## Considered options

1. Our own arithmetic with `Date`.
2. A date library, such as `date-fns`. This was not discussed, and is listed for comparison.
3. Temporal, with `contracts` importing a polyfill.
4. Temporal as built into the runtime, with the web app loading a polyfill where needed.

## Decision outcome

Option 4.

- `contracts` uses the global `Temporal`, and imports no polyfill.
- Before browser code uses it, `apps/web` loads a polyfill for browsers without Temporal. Choose and test the polyfill then.
- Zod still validates strings: Temporal also accepts forms that the API must reject, such as a date with a time.
- Dates stay as `YYYY-MM-DD` strings in contracts, so they can be sent as JSON.

Why the other options were rejected:

- Our own arithmetic: it is code to maintain, and time zone conversion is easy to get wrong.
- A date library: it would be a dependency of `contracts`, which ADR 0002 does not allow.
- Importing a polyfill in `contracts`: also not allowed by ADR 0002.

Still open: what to do with a local time that daylight saving skips or repeats. By default, Temporal picks a time without an error.

## Consequences

### Positive

- Date calculations, and later time zone conversion, are not our own code.
- `contracts` still depends only on `zod`.

### Negative

- Node.js 26 or later is required wherever this code runs. Node 24 does not provide Temporal without extra setup.
- Browser support is incomplete or unconfirmed, Safari's in particular. Nothing enforces the polyfill rule, and no browser or polyfill has been tested.
- The shared TypeScript config now includes Temporal types everywhere, so type checks will not catch browser code that lacks a polyfill.
