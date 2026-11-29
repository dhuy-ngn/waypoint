import { expect, test } from "vitest";
import { addDays, daysBetween, eachDate } from "../src/dates";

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
