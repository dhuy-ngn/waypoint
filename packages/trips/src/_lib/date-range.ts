import type { Trip } from "@waypoint/contracts/trip";

// Calendar dates have no time zone. Reading and formatting them both in UTC
// keeps the day the same wherever this runs.
const dateRangeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const atUtcMidnight = (date: string) => new Date(`${date}T00:00:00Z`);

/**
 * A trip's dates for people to read, such as "1 – 5 Apr 2027", or "1 Apr 2027"
 * for a one-day trip. It does not use `Temporal`, so it can run in a browser.
 */
export function formatDateRange({
  startDate,
  endDate,
}: Pick<Trip, "startDate" | "endDate">): string {
  return dateRangeFormat.formatRange(
    atUtcMidnight(startDate),
    atUtcMidnight(endDate),
  );
}
