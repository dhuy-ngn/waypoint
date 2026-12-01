import { expect, test, vi } from "vitest";
import { formatDateRange } from "./date-range";

// The range has thin spaces around its dash.
test.each([
  ["a one-day trip", "2027-04-01", "2027-04-01", "1 Apr 2027"],
  ["in one month", "2027-04-01", "2027-04-05", "1 – 5 Apr 2027"],
  ["across months", "2027-03-28", "2027-04-02", "28 Mar – 2 Apr 2027"],
  ["across years", "2026-12-30", "2027-01-02", "30 Dec 2026 – 2 Jan 2027"],
])("formats %s", (_, startDate, endDate, expected) => {
  expect(formatDateRange({ startDate, endDate })).toBe(expected);
});

// The furthest zones ahead of and behind UTC, where a shift would show first.
// The module is loaded again after the zone changes, as a date format keeps
// the zone from when it was made.
test.each(["Pacific/Kiritimati", "Pacific/Pago_Pago"])(
  "keeps the same days in %s",
  async (timeZone) => {
    const original = process.env.TZ;
    process.env.TZ = timeZone;
    try {
      vi.resetModules();
      const { formatDateRange: format } = await import("./date-range");
      expect(format({ startDate: "2027-01-31", endDate: "2027-02-28" })).toBe(
        "31 Jan\u2009–\u200928 Feb 2027",
      );
    } finally {
      process.env.TZ = original;
    }
  },
);
