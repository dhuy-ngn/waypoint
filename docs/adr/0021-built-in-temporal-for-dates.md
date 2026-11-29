# 0021. Built-in Temporal for dates

- Status: Proposed
- Date: 2026-11-30

## Context and problem statement

Waypoint calculates with calendar dates, such as the days of a trip and today's date in a time zone, and will need to convert local times between time zones. We do not want to write that arithmetic ourselves. [Temporal](https://github.com/tc39/proposal-temporal) has reached the last stage of the JavaScript standards process, but not every runtime has it.

## Considered options

1. Our own arithmetic with `Date`.
2. A date library, such as `date-fns`. Not compared, listed for comparison.
3. Temporal, with a polyfill imported in `utils`.
4. Temporal, with a polyfill that the app loads.
5. Only the Temporal that is built into the runtime.

## Decision outcome

Option 5: we do not want a polyfill. To make that safe, code that uses Temporal runs on the server only for now. Node.js 26 has it built in.

- Date functions live in `@waypoint/utils/dates`. Dates are `YYYY-MM-DD` text, so that they can be sent as JSON.
- Do not use these functions, or `Temporal`, in code that runs in a browser, including the server render of a Client Component, as that code also runs in the browser. A server can pass a calculated value to the browser.
- We expect browser support to improve before the app is finished. Check our devices and browsers before release, and before using Temporal in browser code.
- Pass the time zone in. No function reads a default one.
- Check the text of a date before giving it to Temporal, which also accepts other forms, such as a date with a time.
- `@waypoint/contracts` does not use these functions, as it depends only on `zod` ([ADR 0002](0002-separate-contracts-package.md)). A schema in it can use the built-in `Temporal`, which is not a dependency. `tripSchema` does, to check how long a trip is. The server rule applies to parsing it, even though `contracts` is shared with the web app.

Why the other options were rejected:

- Our own arithmetic: it is code to maintain, and time zones are easy to get wrong.
- A date library: Temporal gives what is needed so far without a dependency.
- Either polyfill: it adds a dependency, and the app would likely send its code to browsers.

Still open: what to do with a local time that daylight saving skips or repeats. By default, Temporal picks a time without an error.

## Consequences

### Positive

- No new dependency, and date calculations are not our own code.

### Negative

- In a browser without Temporal, code that uses it fails. [MDN's support data](https://github.com/mdn/browser-compat-data/blob/main/javascript/builtins/Temporal/PlainDate.json) lists Safari from 27.3, and [Can I use](https://caniuse.com/temporal) showed no iOS version with it when checked on 2026-11-30. [Next.js's default browsers](https://nextjs.org/docs/architecture/supported-browsers) include older ones, and it does not add Temporal.
- For now, browser code cannot check a trip with `tripSchema`, such as in a form, although the same schema should check data on both sides. In a browser without `Temporal`, parsing throws instead of returning errors.
- Nothing enforces the server rule. Type checks, tests on Node.js, and the build do not show a problem.
- The shared TypeScript config now has Temporal's types everywhere, browser code included.
- `utils` also depends on React and Shiki, which code that only needs dates does not use.
- Node.js 26 or later is needed. Node.js 24 does not have Temporal without extra setup.
