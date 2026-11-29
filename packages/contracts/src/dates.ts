import type { IsoDate } from "./common";

const DAY_IN_MS = 86_400_000;

// UTC has no daylight saving time, so every day is the same length.
const toTime = (date: IsoDate) => Date.parse(`${date}T00:00:00Z`);

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toTime(date) + days * DAY_IN_MS).toISOString().slice(0, 10);
}

/** Days from `start` to `end`: 0 for the same date, negative if `end` is first. */
export function daysBetween(start: IsoDate, end: IsoDate): number {
  return Math.round((toTime(end) - toTime(start)) / DAY_IN_MS);
}

/** Every date from `start` to `end`, including both. */
export function eachDate(start: IsoDate, end: IsoDate): IsoDate[] {
  const length = Math.max(0, daysBetween(start, end) + 1);
  return Array.from({ length }, (_, index) => addDays(start, index));
}
