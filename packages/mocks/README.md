# @waypoint/mocks

Mock providers with artificial latency, chosen errors, and call counters, plus the provider factory.

So far it has only the mock network that mocks will share. There are no providers or factory yet.

## Usage

Each file directly in `src/` with a `.ts` extension is its own entry point, imported as `@waypoint/mocks/<file name>`. Do not add an `index.ts`.

## Mock network

`createMockNetwork` from `@waypoint/mocks/mock-network` makes a mock behave like it is behind a slow network that can fail, and counts its calls. It is not a server: it sends nothing, and has no routes or data. Run each mock method through `call`:

```mermaid
flowchart TD
    call["call(name, operation)"] --> count[Count the call]
    count --> wait[Wait]
    wait --> fail{Listed in errors?}
    fail -- Yes --> error[Reject with its error]
    fail -- No --> run[Run the operation]
```

Every call waits 500 ms by default. A call named in `errors` rejects with the error given for it. That happens before the operation runs, so the call changes nothing ([ADR 0016](../../docs/adr/0016-mock-errors-chosen-by-a-map.md)).

```ts
createMockNetwork({
  latencyMs: 0,
  errors: {
    "weather.getForecast": new ApiError(COMMON_ERRORS, {
      code: "INTERNAL_ERROR",
    }),
  },
});
```

This package does not read environment variables. For other errors in a test, have the operation throw them.

## Rules

Do not import from an app ([ADR 0006](../../docs/adr/0006-web-app-as-composition-layer.md)). Next.js imports are allowed ([ADR 0012](../../docs/adr/0012-nextjs-apis-in-all-packages.md)).

## Testing

```bash
pnpm --filter @repo/vitest-config build
pnpm --filter @waypoint/mocks test
```
