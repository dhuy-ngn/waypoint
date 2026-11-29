// Temporal is built into Node 26. A browser without it needs a polyfill (ADR 0015).
import type { IsoDate } from "./common";

// These do not validate their input: `from` also accepts a date with a time, and
// drops the time. Check outside values with `isoDateSchema` first.
const toPlainDate = (date: IsoDate) => Temporal.PlainDate.from(date);

export function addDays(date: IsoDate, days: number): IsoDate {
  return toPlainDate(date).add({ days }).toString();
}

/** Days from `start` to `end`: 0 for the same date, negative if `end` is first. */
export function daysBetween(start: IsoDate, end: IsoDate): number {
  return toPlainDate(start).until(toPlainDate(end), { largestUnit: "day" }).days;
}

/** Every date from `start` to `end`, including both. */
export function eachDate(start: IsoDate, end: IsoDate): IsoDate[] {
  const length = Math.max(0, daysBetween(start, end) + 1);
  return Array.from({ length }, (_, index) => addDays(start, index));
}
