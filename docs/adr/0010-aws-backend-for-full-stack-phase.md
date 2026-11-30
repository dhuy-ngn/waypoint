# 0010. AWS backend for the full-stack phase

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Waypoint starts as a frontend with mock data ([ADR 0003](0003-contract-first-mock-first.md)). Later it needs accounts, saved trips, and sharing, which require a backend. This needs deciding where the backend runs, which database it uses, and what style of API the web app calls.

## Considered options

Backend:

1. Keep the backend inside the Next.js app.
2. A separate API on AWS.

Backend language:

1. TypeScript, with Hono.
2. Go.
3. Python.
4. Kotlin.
5. Rust.

Java was ruled out, and C# was not compared.

Database:

1. DynamoDB.
2. Postgres.

API style:

1. GraphQL.
2. REST.

## Decision outcome

A separate REST API on AWS Lambda, deployed with CDK, using Postgres, written in Go. It follows the OpenAPI contract ([ADR 0023](0023-openapi-as-the-api-contract.md), proposed), and validates the data that it receives. This work starts after the frontend phase.

The backend inside the Next.js app was rejected because it would be written in JavaScript or TypeScript, and we want to be free to use another language, and to try one. For what the app needs alone, it would be simpler: the [Next.js data security guide](https://nextjs.org/docs/app/guides/data-security) recommends a data access layer for new projects.

### Language: Go

We want to try a language other than TypeScript, and Go is the one that we most want to use. [`oapi-codegen`](https://github.com/oapi-codegen/oapi-codegen) generates Go server code from OpenAPI 3.0 and 3.1, as far as it supports them. It has not been tried yet. Lambda runs Go on an [OS-only runtime](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html), such as `provided.al2023`.

Why the other options were rejected:

- TypeScript: we want to try another language.
- Python: our second choice. [FastAPI's usual approach](https://fastapi.tiangolo.com/features/) starts from Python code, and a [generator that starts from OpenAPI](https://openapi-generator.tech/docs/generators) for it is marked beta.
- Kotlin and Rust: possible, but we prefer Go.

### Database: Postgres

Trips, days, waypoints, budget items, and bookings are related to each other, and the itinerary needs ordered waypoints that can move between days. A relational database fits this well.

DynamoDB was rejected because its single-table design fits this data poorly, and queries that were not planned for are hard to make.

### API style: REST, with Next.js as the backend for frontend

A backend for frontend (BFF) is not an alternative to REST or GraphQL. It is the layer that serves one UI, and the Next.js server takes that role:

```text
Browser -> Next.js (BFF) -> API -> Postgres
```

GraphQL was rejected for now:

- Its main strength is letting different clients choose the data they need. Waypoint has one web app, and a native mobile app is out of scope.
- Each widget can load its own data on the server, so combining the data into one query adds little.
- It adds a schema layer next to the Zod contracts, plus repeated database queries (N+1), query cost limits, and field-level permissions to handle.
- It adds more to learn to a project that already covers drag and drop, Next.js caching, and AWS.

Reconsider if a second client has quite different data needs, if the BFF has to combine several backend services, or if learning GraphQL becomes a goal of its own.

Rules for the BFF:

- No separate BFF service is deployed.
- Business rules and permission checks belong in the API. The BFF handles sessions, calls the API, and shapes data for the UI.
- Server Components read data. Server Actions change it through the API, then refresh the affected cache tags.
- Server Actions are public endpoints, so they validate their input and check the user's access.
- Server code reaches the API through the repository interfaces, so replacing the mocks does not change the UI.

Where this server code lives follows [ADR 0006](0006-web-app-as-composition-layer.md) and [ADR 0012](0012-nextjs-apis-in-all-packages.md).

### Infrastructure and delivery

- One CDK app defines separate stacks, starting with a data stack and an API stack. The database is in the data stack, with protection against deletion.
- The first step is one vertical slice, such as listing trips, working from the web app through the API to the deployed database. Other endpoints follow.
- The web app is hosted on Vercel at first. Hosting Next.js on AWS is left until the API works, because it needs more setup, such as OpenNext or SST.
- Set an AWS Budgets alert before deploying anything. An alert reports spending but does not stop it.

### Still open

- Authentication.
- The Go server library or framework.
- Database host: RDS or Aurora from the start, or Neon first.

## Consequences

### Positive

- The API can be developed and deployed separately from the web app.
- Both sides follow one API description.
- The database can enforce the relationships between trip data.

### Negative

- There is more infrastructure to run and pay for than with a single app.
- Connections from Lambda to Postgres need planning.
- A Lambda function in a VPC needs a route, often a NAT gateway, to reach services outside the VPC. A NAT gateway costs money even when idle. Check network design and current AWS pricing before choosing the database host.
- Requests pass through an extra network hop, which adds more delay if Vercel and AWS are in different regions.
- REST may need several requests, or endpoints shaped for one screen, where one GraphQL query would do.
- Business rules that both sides need are written twice, in TypeScript and Go.
- The Go program is built for Linux and the chosen processor type, as Lambda has no Go-specific runtime.
