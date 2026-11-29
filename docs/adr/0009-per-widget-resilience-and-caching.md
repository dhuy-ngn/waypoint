# 0009. Per-widget resilience and caching

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Widgets use data that changes at different rates and can be slow or fail. One failing source should not break the whole dashboard.

## Considered options

1. One loading, error, and caching policy for the whole dashboard.
2. A separate policy for each widget.

## Decision outcome

Option 2. Each widget has its own loading state, error boundary, timeout, and fallback. Caching uses Next.js `cacheLife` and `cacheTag`, and edits invalidate the affected tags.

| Data                                      | Freshness                             |
| ----------------------------------------- | ------------------------------------- |
| Trip data, such as itinerary and bookings | Dynamic; itinerary is tagged per trip |
| Exchange rates                            | Cached for hours                      |
| Weather                                   | Short cache, tagged per location      |
| Place details                             | Long cache                            |
| Countdown and stats                       | Derived from other data               |

Under [ADR 0012](0012-nextjs-apis-in-all-packages.md), Next.js caching calls may live in packages. Packages also define the data interfaces and UI states. This requires enabling `cacheComponents` in the Next.js config.

## Consequences

### Positive

- A failure stays within one widget.
- Each data source can be cached to suit how often it changes.

### Negative

- Each widget has more states to build and test.
- Missing cache invalidation can leave stale data on screen.
