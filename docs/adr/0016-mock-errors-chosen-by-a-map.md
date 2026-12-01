# 0016. Mock errors chosen by a map

- Status: Accepted
- Date: 2026-11-29
- Note: [ADR 0025](0025-mock-scenarios-chosen-by-a-cookie.md), proposed, would replace how the app chooses a scenario: several at once from a cookie, instead of one from `MOCK_SCENARIO`.

## Context and problem statement

[ADR 0003](0003-contract-first-mock-first.md) says that mocks have artificial latency, random failures, and call counters. We want the mocks to behave the same way on every run, and to simulate the different errors that a server returns.

## Considered options

1. Random failures and a random delay, as before.
2. Fail every Nth call.
3. One switch that makes every call fail.
4. A list of calls that fail as unavailable.
5. A map from each failing call to its error.

## Decision outcome

Option 5, with a fixed delay. It replaces the random failures in ADR 0003. The rest of that ADR still applies.

- Every mock call waits the same time, 500 ms by default.
- `createMockNetwork` takes `errors`, a map from a call name to an `ApiError`. No other call is made to fail.
- A listed call rejects with its error even when the input and data are valid. Its operation does not run, so no data changes. This is intended, for testing.
- Named scenarios, each making one or more calls fail, come with the APIs that they use. The app will choose one with `MOCK_SCENARIO`, read on the server. An unknown name should be rejected.
- Choosing a scenario in the app is for local development with mocks only. The server must ignore it when deployed, previews included, or when using real services. Tests can pass `errors` directly anywhere, CI included.
- `mocks` does not read environment variables ([ADR 0006](0006-web-app-as-composition-layer.md)). The app passes the choice in. Tests pass their own map.

Why the other options were rejected:

- Random failures and delay: results differ between runs.
- Every Nth call: which call fails depends on how many came before, so a part cannot be made to fail when wanted.
- One switch: it cannot fail one part while the others keep working.
- A list of unavailable calls: it cannot simulate other server errors.

## Consequences

### Positive

- The same settings give the same results.
- We can check that one failing part does not stop the others, for any error.

### Negative

- Failures show up only when someone turns them on.
- A listed call fails on every try, so a retry that succeeds cannot be shown without changing the setting.
- A mistyped call name fails nothing, without a warning. This is expected: only an exact name matches.
- Nothing checks yet that an API can really return the error given to its call.
- A forced error does not show that the real check works. Test each check with forced errors off.
- A fixed delay is unlikely to show problems caused by responses arriving in a different order. Where order matters, tests must control it.
