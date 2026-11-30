# 0023. OpenAPI as the API contract

- Status: Proposed
- Date: 2026-11-30

## Context and problem statement

The contracts are Zod schemas and TypeScript ([ADR 0002](0002-separate-contracts-package.md)), so only a backend in TypeScript can use them directly. We want to be free to use another language for the backend, and to try one: the plan is now Go ([ADR 0010](0010-aws-backend-for-full-stack-phase.md), proposed). This needs deciding what the web app and that backend share.

## Considered options

1. Keep the Zod contracts, and write the backend in TypeScript.
2. Keep Zod as the source, and generate an [OpenAPI](https://spec.openapis.org/oas/latest.html) description from it (code-first).
3. Write the OpenAPI description first, and generate code from it (design-first).
4. Keep Zod schemas and an OpenAPI description, each written by hand. Not discussed, listed for comparison.

## Decision outcome

Option 3: an OpenAPI file that we edit is the contract.

Why the other options were rejected:

- TypeScript only: it takes away the choice of language.
- Code-first: the source would stay in TypeScript, whatever the backend is written in. Not everything in Zod can be [converted](https://zod.dev/json-schema).
- Two hand-written sources: they can come to differ.

The [OpenAPI Initiative strongly recommends design-first](https://learn.openapis.org/best-practices.html), as code can create more than OpenAPI can describe, and recommends one source of truth. It also says that writing a large description fully by hand is impractical, and that tools can help.

### Rules

These apply to each contract once it has moved. Until then, ADR 0002 and the current Zod code apply to it.

- The OpenAPI file is the one source for data shapes, operations, and error codes.
- Do not edit generated code. A check in CI fails when it does not match the file.
- A rule that the file cannot express, such as a trip's end date not being before its start date, is written in each language that enforces it. Each version is tested with the same examples, kept in a form that any language can read.
- TypeScript interfaces, such as `TripRepository`, can stay hand-written. Mocks still implement them, without imitating HTTP requests.

### Changing over

1. This record, and the related plans.
2. A trial with places, using one OpenAPI file: compare TypeScript code generators, check what they make against the current schemas, without replacing them, and try Go code generation with `oapi-codegen`. This does not build the backend. If either language has no generator that works well enough, this decision is looked at again.
3. Move places and the shared basics.
4. Move trips.

Work on trips continues after that.

### What this replaces

Once accepted, this replaces the rules in ADR 0002 that `contracts` depends only on `zod`, that types come from `z.infer`, and that there is one Zod schema for each entity. A separate `contracts` package stays. ADR 0002 is accepted, so its rules apply until this record is accepted too, which has to happen before any contract moves.

### Still open

To decide during the trial:

- The code generators, what they generate, and whether to commit it.
- The OpenAPI version, and where the file lives, as one file or several.
- How to keep checks that the file may not express, such as trimming text and the checks that use `Temporal`.
- How `ApiError` and each operation's error codes come from the file.

To decide later:

- Which interfaces, such as `PlacesProvider`, are operations of our backend.

## Consequences

### Positive

- The backend can use any language that can follow the description.
- The API is designed apart from either side's code.

### Negative

- There is more tooling to set up and keep working.
- Generated checks may not behave as the current schemas do.
- Some rules are written once for each language, and can come to differ where no example covers them.
- The Go backend cannot use `trips-logic`, so any of its rules that the backend needs are written again.
- URLs, methods, headers, and error responses have to be designed when a contract moves, before there is a backend to try them. This includes how a waypoint change is checked against a trip's version ([ADR 0018](0018-api-error-codes-and-trip-versions.md)).
- Trip features wait while the contracts move.
