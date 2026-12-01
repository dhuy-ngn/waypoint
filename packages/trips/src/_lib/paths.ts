// The app mounts this package at `/trips` (ADR 0026).
const TRIPS_PATH = "/trips";

/** The query key for a page of the list. Its value is the API's cursor. */
export const PAGE_PARAM = "page";

/** A trip's own page. */
export function tripPath(id: string): string {
  return `${TRIPS_PATH}/${encodeURIComponent(id)}`;
}

/** The page of the list that starts at the cursor. */
export function tripListPath(cursor: string): string {
  return `${TRIPS_PATH}?${new URLSearchParams({ [PAGE_PARAM]: cursor })}`;
}
