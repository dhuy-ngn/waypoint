import { expect, test } from "vitest";
import { tripSchema } from "./schema";

const hanoi = {
  id: "1581130",
  name: "Hanoi",
  countryCode: "VN",
  coordinates: { latitude: 21.0245, longitude: 105.84117 },
  timeZone: "Asia/Bangkok",
};

const trip = {
  id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c",
  name: "Vietnam",
  destinations: [hanoi],
  startDate: "2027-03-01",
  endDate: "2027-03-08",
  archived: false,
  etag: '"1"',
};

const accepts = (change: object) =>
  tripSchema.safeParse({ ...trip, ...change }).success;

test("accepts a trip, and trims its name", () => {
  expect(tripSchema.parse({ ...trip, name: "  Vietnam " })).toEqual(trip);
});

test.each([
  ["lasting one day", { endDate: "2027-03-01" }],
  ["with a name of 120 characters", { name: "a".repeat(120) }],
  [
    "with 50 destinations, repeats included",
    { destinations: Array(50).fill(hanoi) },
  ],
  ["ending the day before 10 years have passed", { endDate: "2037-02-28" }],
  [
    "from 29 February to the last day within 10 years",
    { startDate: "2028-02-29", endDate: "2038-02-28" },
  ],
])("accepts a trip %s", (_, change) => {
  expect(accepts(change)).toBe(true);
});

test.each([
  ["with an ID that is not a UUID v7", { id: "trip-1" }],
  ["with a name of only spaces", { name: "  " }],
  ["with a name over 120 characters", { name: "a".repeat(121) }],
  ["with no destinations", { destinations: [] }],
  ["with 51 destinations", { destinations: Array(51).fill(hanoi) }],
  ["with an invalid destination", { destinations: [{ ...hanoi, id: "" }] }],
  ["starting on a date that does not exist", { startDate: "2027-02-29" }],
  ["with a time in its end date", { endDate: "2027-03-08T09:00" }],
  ["without archived", { archived: undefined }],
  ["with a weak etag", { etag: 'W/"1"' }],
  [
    "from 29 February to 1 March 10 years later",
    { startDate: "2028-02-29", endDate: "2038-03-01" },
  ],
])("rejects a trip %s", (_, change) => {
  expect(accepts(change)).toBe(false);
});

test.each([
  ["a start date that is not text of a date", { startDate: "soon" }],
  ["an end date that is not text of a date", { endDate: "later" }],
  [
    "dates that do not exist",
    { startDate: "2027-02-29", endDate: "2027-02-30" },
  ],
  ["an end date with a time", { endDate: "2027-03-08T09:00" }],
])("returns an error, without throwing, for %s", (_, change) => {
  // The length check must not hand such a date to `Temporal`.
  expect(accepts(change)).toBe(false);
});

test.each([
  ["2027-02-28", "The end date is before the start date"],
  ["2037-03-01", "A trip must be shorter than 10 years"],
])("says why an end date of %s is wrong", (endDate, message) => {
  const result = tripSchema.safeParse({ ...trip, endDate });

  expect(result.error?.issues).toMatchObject([{ path: ["endDate"], message }]);
});
