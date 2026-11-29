# 0005. Waypoint as app name and core entity

- Status: Accepted
- Date: 2026-11-29

## Context and problem statement

The project needs a name, and the itinerary item needs a domain term that is used consistently in contracts, UI, and later the database.

## Considered options

1. Entity named `Stop`, app named something else (Tripboard, Itinera, and similar).
2. Entity named `Waypoint`, app named Waypoint.

## Decision outcome

Option 2. The app is named Waypoint, internal packages use the `@waypoint/*` scope, and the itinerary entity is `Waypoint`: an ordered item inside a `Day` of a `Trip`.

## Consequences

### Positive

- One vocabulary across code, UI, and documentation.

### Negative

- The name is common. Check domain and package-scope availability before any public release. Internal packages are not published, so collisions do not matter yet.
