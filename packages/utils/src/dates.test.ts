import { expect, test } from "vitest";
import { addDays, daysBetween, eachDate, todayIn } from "./dates";

test.each([
  ["2026-11-30", 1, "2026-12-01"],
  ["2026-12-31", 1, "2027-01-01"],
  ["2028-02-28", 1, "2028-02-29"],
  ["2026-03-01", -1, "2026-02-28"],
  ["2026-12-01", 0, "2026-12-01"],
])("adding to %s: %i days gives %s", (date, days, expected) => {
  expect(addDays(date, days)).toBe(expected);
});

test("counts the days between two dates, in either direction", () => {
  expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
  expect(daysBetween("2027-01-02", "2026-12-30")).toBe(-3);
  expect(daysBetween("2026-12-01", "2026-12-01")).toBe(0);
});

test("lists every date, including both ends", () => {
  expect(eachDate("2026-11-29", "2026-12-02")).toEqual([
    "2026-11-29",
    "2026-11-30",
    "2026-12-01",
    "2026-12-02",
  ]);
  expect(eachDate("2026-12-01", "2026-12-01")).toEqual(["2026-12-01"]);
});

test("lists nothing when the end is before the start", () => {
  expect(eachDate("2026-12-02", "2026-12-01")).toEqual([]);
});

test.each([
  "2026-12-01T09:00",
  "20261201",
  "2026-12-01[u-ca=japanese]",
  "+002026-12-01",
  " 2026-12-01",
  "2026-02-30",
  "2026-13-01",
  "",
])("every function rejects the date %j", (date) => {
  expect(() => addDays(date, 1)).toThrow(RangeError);
  expect(() => daysBetween("2026-01-01", date)).toThrow(RangeError);
  expect(() => eachDate(date, "2026-12-31")).toThrow(RangeError);
});

test.each([
  ["Asia/Ho_Chi_Minh", "2026-12-01"],
  ["Asia/Tokyo", "2026-12-01"],
  ["America/New_York", "2026-11-30"],
  ["UTC", "2026-11-30"],
])("at 18:00 UTC on 30 November, today in %s is %s", (timeZone, date) => {
  expect(todayIn(timeZone, "2026-11-30T18:00:00Z")).toBe(date);
});

test("without a moment, gives today", () => {
  const today = () => Temporal.Now.plainDateISO("Asia/Tokyo").toString();
  // Read on both sides, in case the day changes during the test.
  const before = today();
  const result = todayIn("Asia/Tokyo");
  expect([before, today()]).toContain(result);
});

test.each([
  ["an unknown time zone", "Mars/Olympus_Mons", "2026-11-30T18:00:00Z"],
  ["a moment without an offset", "Asia/Tokyo", "2026-11-30T18:00:00"],
])("rejects %s", (_, timeZone, now) => {
  expect(() => todayIn(timeZone, now)).toThrow(RangeError);
});
