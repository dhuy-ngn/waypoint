# 0008. Plain Markdown notes with one shared editor

- Status: Proposed
- Date: 2026-11-29

## Context and problem statement

Notes appear in the Notes widget, on each waypoint, and in a trip journal. They need to behave the same way everywhere, be stored in a simple format, and be safe to display when trips are shared.

## Considered options

1. A plain text area in each place.
2. A rich text editor that stores its own document format.
3. One shared editor that stores plain Markdown.

## Decision outcome

Option 3.

- One editor has three presets: compact, widget, and full page.
- Content is stored as plain Markdown, so the contract is a length-limited string.
- Tiptap is the recommended editor. Confirm its Markdown support before accepting this ADR.
- Read-only views use `react-markdown` with sanitization.
- The editor loads lazily. Autosave is debounced and shows whether saving worked.
- The first version covers headings, bold, italic, lists, task lists, links, and code.

The editor lives in a package outside `@waypoint/shadcn-ui`, which [ADR 0006](0006-web-app-as-composition-layer.md) reserves for shadcn components.

## Consequences

### Positive

- Notes look and behave consistently.
- Stored content does not depend on the editor library.

### Negative

- Formatting is limited to what survives the round trip to Markdown.
- Editing and read-only rendering use different libraries, so their output must be kept consistent.
