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

### Trial results

The trial described places in one OpenAPI 3.1 file, on 2026-11-30 and 2026-12-01, outside the repository. Both languages had a generator that works well enough, so the decision stands.

TypeScript, where the repository uses TypeScript 7.0.2:

| Generator                                                                          | With TypeScript 7         | Findings                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Hey API](https://github.com/hey-api/openapi-ts) 0.99.0, the latest stable release | Crashes                   | Named Zod schemas and types, errors included. The `Destination` type matches the current one. It also works with TypeScript 5 and 6.0.3, with the same output. Setting `output.entryFile` to `false` stops it from creating an `index.ts`. |
| Hey API `0.0.0-next-20260930190945`, a prerelease                                  | Works                     | The same output as 0.99.0, apart from whitespace.                                                                                                                                                                                          |
| [Kubb](https://kubb.dev) 5.28.0                                                    | Works                     | A stable release with clear names. The setup that was tried made no TypeScript types for each operation's errors.                                                                                                                          |
| [Orval](https://orval.dev) 8.49.0                                                  | Works                     | Repeats schemas inline. It made error schemas only with errors listed by status and `generateEachHttpStatus` turned on.                                                                                                                    |
| [openapi-typescript](https://openapi-ts.dev) 7.13.0                                | Does not install normally | Types only, with no Zod schemas. Its peer dependency asks for TypeScript 5.                                                                                                                                                                |

openapi-zod-client was not tried, as it generates Zod 3.

- In the cases tried, Hey API's and Kubb's Zod schemas differed from the current ones only in trimming text, and in checking that a time zone is a known one and not under `Etc/`.
- A small hand-written layer over Hey API's output matched the current schemas in all the cases tried. It was run on the output of 0.99.0.
- With errors listed by status, a type check on a hand-written list of codes and statuses caught a wrong status, a missing code, and an extra code. A `default` error response does not say which status each code has.

Go, with `oapi-codegen` 2.9.0:

- The generated code builds. On its own, it does not check limits such as the largest page size, and does not apply default values.
- With its [`nethttp-middleware`](https://github.com/oapi-codegen/nethttp-middleware) 1.3.1, the limits that were tried on requests were checked, and the default was applied. Its errors are plain text, so [problem details](https://www.rfc-editor.org/rfc/rfc9457) need a custom handler, which was not tried.
- The generated server code let an invalid response through. Checking responses with the middleware was not tried.
- Neither the generated code nor the middleware trims text.
- Error schemas written inline for each status get unclear Go names.

Not tried: running Biome on generated files, the CI check, Go on AWS Lambda, and the hand-written layer or the error list check with Kubb or Orval.

### Choices from the trial

- **OpenAPI:** version 3.1, in one file in `packages/contracts` to start with. Each operation lists its error responses by status, not as `default`.
- **TypeScript:** Hey API 0.99.0 with TypeScript 6.0.3, in a small workspace used only to generate code. Both are pinned to those exact versions. It generates only types and Zod schemas, with no `index.ts`. The rest of the repository stays on TypeScript 7.
- **Checks the file does not express:** a small hand-written layer over the generated schemas adds trimming and the time zone checks. Checks that use `Temporal` are hand-written too.
- **Error codes:** each operation keeps a short hand-written list of codes and statuses, as `ApiError` needs the statuses at runtime. The type check fails when a list does not match the generated types.
- **Go:** `oapi-codegen` with `nethttp-middleware`, set up when the backend is built.
- **Generated files:** they are committed, and CI checks that they are up to date.

About the second TypeScript version:

- The generated files passed a TypeScript 7 check. TypeScript 6 was tried only outside the repository, so check when places move that pnpm keeps the two versions apart.
- The extra workspace can go once a stable Hey API release works with TypeScript 7. [TypeScript 7 support](https://github.com/hey-api/hey-api/issues/4235) was still an open issue upstream during the trial.
- Hey API is below version 1.0, so check the output when upgrading it.

Why the other options were not chosen:

- Hey API's prerelease: it needs no second TypeScript version, but it is not a stable release. Its version number is also in the affected range of [GHSA-hhx9-57xq-r5rw](https://github.com/advisories/GHSA-hhx9-57xq-r5rw), of medium severity, so security tools may flag it. The advisory is about generated API client code, and whether the prerelease has the fix was not checked.
- Kubb: in the setup that was tried, the error list check has no types for each operation to use. It is also downloaded far less than Hey API or Orval.
- Orval: its schemas are repeated inline.
- openapi-typescript: it makes no Zod schemas, and does not install normally with TypeScript 7.

### Still open

To decide when places move:

- The file's name and folder in `packages/contracts`, and where the generated files and the hand-written layer go.
- The name and folder of the workspace that generates code.

To decide later:

- Which interfaces, such as `PlacesProvider`, are operations of our backend.

## Consequences

### Positive

- The backend can use any language that can follow the description.
- The API is designed apart from either side's code.

### Negative

- There is more tooling to set up and keep working.
- Generated checks may not behave as the current schemas do.
- Generating code needs a second TypeScript version, in its own workspace.
- Some rules are written once for each language, and can come to differ where no example covers them.
- The Go backend cannot use `trips-logic`, so any of its rules that the backend needs are written again.
- URLs, methods, headers, and error responses have to be designed when a contract moves, before there is a backend to try them. This includes how a waypoint change is checked against a trip's version ([ADR 0018](0018-api-error-codes-and-trip-versions.md)).
- Trip features wait while the contracts move.
