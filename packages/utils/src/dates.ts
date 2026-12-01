// These use the built-in `Temporal`, with no polyfill. Use them on the server
// only for now: some browsers do not have it (ADR 0021).

// `Temporal` also reads text such as `20261201`, and drops a time after a date.
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Throws a `RangeError` for anything but a real `YYYY-MM-DD` date.
function toPlainDate(date: string): Temporal.PlainDate {
  if (!DATE_REGEX.test(date)) {
    throw new RangeError(`Not a YYYY-MM-DD date: ${date}`);
  }
  return Temporal.PlainDate.from(date);
}

/** The date a number of days later, or earlier if the number is negative. */
export function addDays(date: string, days: number): string {
  return toPlainDate(date).add({ days }).toString();
}

/** Days from `start` to `end`: 0 for the same date, negative if `end` is first. */
export function daysBetween(start: string, end: string): number {
  return toPlainDate(start).until(toPlainDate(end), { largestUnit: "day" })
    .days;
}

/** Every date from `start` to `end`, including both. None if `end` is first. */
export function eachDate(start: string, end: string): string[] {
  const length = Math.max(0, daysBetween(start, end) + 1);
  return Array.from({ length }, (_, index) => addDays(start, index));
}

/**
 * The date in a time zone at a moment, which is now unless given. The zone has
 * no default, so that the date in UTC is not used by mistake. Pass a zone that
 * has been checked: this does not accept the same names as a destination's
 * `timeZone` in `contracts`.
 *
 * @param now A moment with its offset, such as `2026-11-30T18:00:00Z`.
 */
export function todayIn(timeZone: string, now?: string): string {
  const moment =
    now === undefined ? Temporal.Now.instant() : Temporal.Instant.from(now);
  return moment.toZonedDateTimeISO(timeZone).toPlainDate().toString();
}
