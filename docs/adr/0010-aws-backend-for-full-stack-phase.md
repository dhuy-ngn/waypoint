# 0010. AWS backend for the full-stack phase

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Waypoint starts as a frontend with mock data ([ADR 0003](0003-contract-first-mock-first.md)). Later it needs accounts, saved trips, and sharing, which require a backend.

## Considered options

1. Keep the backend inside the Next.js app.
2. A separate API on AWS.

## Decision outcome

Option 2: a Hono API on AWS Lambda, deployed with CDK, using Postgres. It validates data with the shared contracts ([ADR 0002](0002-separate-contracts-package.md)). This work starts after the frontend phase.

Still open:

- Authentication.
- HTTP contract style: ts-rest, OpenAPI generated from Zod, or data schemas only.
- Database host: RDS or Aurora from the start, or Neon first.

## Consequences

### Positive

- The API can be developed and deployed separately from the web app.
- Both sides share the same data schemas.

### Negative

- There is more infrastructure to run and pay for than with a single app.
- Connections from Lambda to Postgres need planning.
