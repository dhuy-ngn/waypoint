# 0019. HTTP standards and Waypoint API rules

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Contracts describe an API that a real backend will provide later ([ADR 0003](0003-contract-first-mock-first.md)). We need shared rules for it, so that we do not invent them one API at a time. The backend is planned as HTTP and JSON, without protocol buffers.

## Considered options

1. [Google's API Improvement Proposals](https://google.aip.dev/).
2. One company's REST guide, such as [Zalando's](https://opensource.zalando.com/restful-api-guidelines/) or [Microsoft's for Azure](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md).
3. [JSON:API](https://jsonapi.org/format/).
4. HTTP standards where they apply, and our own rules for the rest.

## Decision outcome

Option 4, as it fits a plain HTTP and JSON API and lets each error have one specific code.

Why the other options were rejected:

- Google's AIPs: they can be [presented as HTTP and JSON](https://google.aip.dev/127), but are built around protocol buffers. They also bring resource names and a [standard code beside each specific error](https://google.aip.dev/193).
- One company's guide: it carries that company's needs. Zalando's requires `snake_case` JSON, and Microsoft's is written for Azure.
- JSON:API: it requires its own request and response structure.

### From standards

- **Meaning of HTTP:** [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), including status codes, `ETag` and `If-Match`.
- **Error responses:** [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) problem details. [ADR 0018](0018-api-error-codes-and-trip-versions.md) says how our errors fit it.
- **API description:** [OpenAPI](https://spec.openapis.org/oas/latest.html), planned as the contract itself, written before the backend ([ADR 0023](0023-openapi-as-the-api-contract.md), proposed). It describes an API, and does not set design rules.

The parts that exist only in HTTP, such as headers and error responses, are built with the backend. With ADR 0023, they are designed and described earlier, when each contract moves to OpenAPI. Mocks keep the error codes and `etag` values, and do not imitate HTTP requests.

### Our own rules

- Name fields in `camelCase`, in TypeScript and JSON.
- `id` identifies something. `name` is the name that people see.
- Use standard values: ISO 3166-1 alpha-2 in `countryCode`, ISO 4217 in `currencyCode`, and IANA time zone names in `timeZone`.
- Add pages only to a list that can grow without limit, decided for each API. The request takes an optional `cursor` and `limit`. The response gives `nextCursor`, and leaves it out on the last page. A cursor is opaque and safe in a URL.
- A text field called `etag` stands for the version of data that can be edited ([ADR 0018](0018-api-error-codes-and-trip-versions.md)).

Add a rule here, or in a later ADR, when an API needs one that is missing.

## Consequences

### Positive

- The backend can use ordinary HTTP without protocol buffers.
- The rules cover only what our APIs need.

### Negative

- No single guide answers every question. We have to decide and maintain the rest.
- Nothing checks that our own rules are followed.
- Only the parts of the standards used here have been read, and only parts of the longer guides that were compared.
- The HTTP parts are not tested by mocks, and need their own tests with the backend.
