import { expect, test } from "vitest";
import { getTripStatus } from "./trip-status";

const trip = { startDate: "2027-03-01", endDate: "2027-03-08" };

test.each([
  ["2027-02-28", "upcoming"],
  ["2027-03-01", "ongoing"],
  ["2027-03-04", "ongoing"],
  ["2027-03-08", "ongoing"],
  ["2027-03-09", "past"],
])("on %s the trip is %s", (today, status) => {
  expect(getTripStatus(trip, today)).toBe(status);
});

test.each([
  ["2027-02-28", "upcoming"],
  ["2027-03-01", "ongoing"],
  ["2027-03-02", "past"],
])("on %s a one-day trip is %s", (today, status) => {
  const oneDay = { startDate: "2027-03-01", endDate: "2027-03-01" };

  expect(getTripStatus(oneDay, today)).toBe(status);
});

test.each(["", "today", "2027-3-1", "2027-03-08T09:00:00Z"])(
  "throws for a today of %j",
  (today) => {
    expect(() => getTripStatus(trip, today)).toThrow(RangeError);
  },
);
