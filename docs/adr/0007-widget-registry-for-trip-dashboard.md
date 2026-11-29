# 0007. Widget registry for the trip dashboard

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Each trip has its own dashboard. People can add, remove, move, and resize widgets, and the layout is saved per trip. More widget types will be added over time.

## Considered options

1. A fixed dashboard layout.
2. A customizable grid that hard-codes each widget type.
3. A customizable grid driven by a widget registry.

## Decision outcome

Option 3. Each widget registers its schema, default size, and data needs. The grid works from these definitions. Drag and drop must work with a keyboard, and a layout can be reset to the default.

## Consequences

### Positive

- A new widget can be added without changing the grid.
- Widgets can be tested on their own, in line with [ADR 0006](0006-web-app-as-composition-layer.md).

### Negative

- The registry contract has to be designed before the first widgets.
- Saved layouts must cope with widgets or schemas that change later.
