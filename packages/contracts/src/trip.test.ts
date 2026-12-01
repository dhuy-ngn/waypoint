import { expect, test } from "vitest";
import dateExamples from "../examples/trip-date-examples.json";
import nameExamples from "../examples/trip-name-examples.json";
import { getTripPathSchema } from "./generated/zod";
import {
  tripChangeSchema,
  tripInputSchema,
  tripPageSchema,
  tripSchema,
  updateTripInputSchema,
} from "./trip";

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

// The hand-written layer has to apply the rules that the generated schema lacks.
test.each(dateExamples.cases)(
  "a trip that $name is valid: $valid",
  ({ startDate, endDate, valid }) => {
    expect(accepts({ startDate, endDate })).toBe(valid);
  },
);

test.each(nameExamples.cases)(
  "the name $value is valid: $valid",
  ({ value, valid, parsed }) => {
    const result = tripSchema.safeParse({ ...trip, name: value });

    expect(result.success).toBe(valid);
    if (result.success) expect(result.data.name).toBe(parsed);
  },
);

test.each([
  ["uppercase", "01A227BF-2EDB-7660-8266-D23B80FB5BD2"],
  ["UUID v4", "3e09b1cc-7327-47c5-8167-6e805342cf27"],
  ["nil UUID", "00000000-0000-0000-0000-000000000000"],
  ["name", "trip-1"],
  ["empty string", ""],
])("an ID that is a %s is rejected", (_, id) => {
  expect(accepts({ id })).toBe(false);
  expect(getTripPathSchema.safeParse({ id }).success).toBe(false);
});

test("a lowercase UUID v7 is accepted as an ID", () => {
  const id = "01a227bf-2edb-7660-8266-d23b80fb5bd2";

  expect(accepts({ id })).toBe(true);
  expect(getTripPathSchema.safeParse({ id }).success).toBe(true);
});

test.each(['"1"', '"xyzzy"', '"a-b_c.d/e"'])("accepts the etag %s", (etag) => {
  expect(tripSchema.parse({ ...trip, etag }).etag).toBe(etag);
});

test.each([
  ["no quotes", "xyzzy"],
  ["a weak tag", 'W/"xyzzy"'],
  ["an empty tag", '""'],
  ["a quote inside", '"a"b"'],
  ["a space", '"a b"'],
  ["nothing", ""],
])("rejects an etag with %s", (_, etag) => {
  expect(accepts({ etag })).toBe(false);
});

test("a trip applies the destination's hand-written rules", () => {
  const spaced = { ...hanoi, name: "  Hanoi " };

  expect(tripSchema.parse({ ...trip, destinations: [spaced] })).toEqual(trip);
  expect(accepts({ destinations: [{ ...hanoi, timeZone: "Etc/GMT" }] })).toBe(
    false,
  );
});

test("a page applies the trip's hand-written rules", () => {
  const spaced = { ...trip, name: "  Vietnam " };

  expect(tripPageSchema.parse({ trips: [spaced] })).toEqual({ trips: [trip] });
  expect(
    tripPageSchema.safeParse({ trips: [{ ...trip, endDate: "2027-02-28" }] })
      .success,
  ).toBe(false);
});

const createInput = {
  name: "Vietnam",
  destinationIds: ["1581130"],
  startDate: "2027-03-01",
  endDate: "2027-03-08",
};
const canCreate = (change: object) =>
  tripInputSchema.safeParse({ ...createInput, ...change }).success;

test("the input for a new trip has the same name and date rules", () => {
  for (const { startDate, endDate, valid } of dateExamples.cases) {
    expect(canCreate({ startDate, endDate })).toBe(valid);
  }
  for (const { value, valid, parsed } of nameExamples.cases) {
    const result = tripInputSchema.safeParse({
      ...createInput,
      name: value,
    });
    expect(result.success).toBe(valid);
    if (result.success) expect(result.data.name).toBe(parsed);
  }
});

test("the input for a new trip drops fields that the server sets", () => {
  const input = { ...createInput, id: trip.id, archived: true, etag: '"1"' };

  expect(tripInputSchema.parse(input)).toEqual(createInput);
});

test.each([
  ["50 destination IDs, repeats included", Array(50).fill("1581130"), true],
  ["no destination IDs", [], false],
  ["51 destination IDs", Array(51).fill("1581130"), false],
  ["an empty destination ID", [""], false],
  ["a destination ID that is a number", [1581130], false],
])("checks a new trip with %s", (_, destinationIds, valid) => {
  expect(canCreate({ destinationIds })).toBe(valid);
});

const change = { id: trip.id, etag: trip.etag };

test("an update has the same rules as a new trip, plus the change", () => {
  const update = { ...createInput, ...change, name: "  Vietnam " };

  expect(updateTripInputSchema.parse(update)).toEqual({
    ...createInput,
    ...change,
  });
  for (const { startDate, endDate, valid } of dateExamples.cases) {
    const result = updateTripInputSchema.safeParse({
      ...update,
      startDate,
      endDate,
    });
    expect(result.success).toBe(valid);
  }
});

test.each([
  ["no etag", { etag: undefined }],
  ["a weak etag", { etag: 'W/"1"' }],
  ["an ID that is not a UUID v7", { id: "trip-1" }],
  ["no ID", { id: undefined }],
])("a change with %s is invalid", (_, edit) => {
  expect(tripChangeSchema.safeParse({ ...change, ...edit }).success).toBe(
    false,
  );
  expect(
    updateTripInputSchema.safeParse({ ...createInput, ...change, ...edit })
      .success,
  ).toBe(false);
});

test("a change keeps only the ID and etag", () => {
  expect(tripChangeSchema.parse({ ...change, archived: true })).toEqual(change);
});
