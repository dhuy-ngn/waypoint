# 0001. Record architecture decisions

- Status: Accepted
- Date: 2026-11-29

## Context and problem statement

Waypoint is a long-lived pet project that will grow from frontend-only to full stack. Decisions about package boundaries, caching, and hosting are easy to forget and hard to justify later.

## Considered options

1. No formal record.
2. Notes in a wiki or Notion.
3. MADR files in the repository.

## Decision outcome

Option 3. ADRs live in `docs/adr`, are numbered `NNNN-title.md`, and are created by copying `0000-template.md`. [ADR 0004](0004-package-scaffolding-turbo-gen.md) plans a generator for this, which is not set up yet. Valid statuses are Proposed, Accepted, and Superseded by NNNN. An ADR is written when the decision is made and lists the alternatives that were rejected.

## Consequences

### Positive

- Decisions are versioned with the code and reviewable in pull requests.
- Rejected alternatives are documented, which helps in design discussions.

### Negative

- Small upkeep cost for every significant decision.
