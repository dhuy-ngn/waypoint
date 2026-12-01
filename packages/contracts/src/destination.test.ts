import { expect, test } from "vitest";
import nameExamples from "../examples/destination-name-examples.json";
import timeZoneExamples from "../examples/time-zone-examples.json";
import { destinationSchema } from "./destination";

const kyoto = {
  id: "1857910",
  name: "Kyoto",
  region: "Kyoto",
  countryCode: "JP",
  countryName: "Japan",
  coordinates: { latitude: 35.02107, longitude: 135.75385 },
  timeZone: "Asia/Tokyo",
};

test("accepts a destination", () => {
  expect(destinationSchema.parse(kyoto)).toEqual(kyoto);
});

test("the region and country name can be left out", () => {
  const { region, countryName, ...required } = kyoto;
  expect(destinationSchema.parse(required)).toEqual(required);
});

test.each(["id", "name", "countryCode", "coordinates", "timeZone"] as const)(
  "requires %s",
  (field) => {
    const input = { ...kyoto, [field]: undefined };
    expect(destinationSchema.safeParse(input).success).toBe(false);
  },
);

test.each([
  ["an empty ID", { id: "" }],
  ["an ID that is a number", { id: 1857910 }],
  ["a name of only spaces", { name: "  " }],
  ["a name over 200 characters", { name: "a".repeat(201) }],
  ["an empty region", { region: "" }],
  ["a lowercase country code", { countryCode: "jp" }],
  ["a three-letter country code", { countryCode: "JPN" }],
  ["a latitude past the pole", { coordinates: { latitude: 91, longitude: 0 } }],
  [
    "a longitude out of range",
    { coordinates: { latitude: 0, longitude: 181 } },
  ],
  ["an offset as the time zone", { timeZone: "+09:00" }],
])("rejects %s", (_, change) => {
  expect(destinationSchema.safeParse({ ...kyoto, ...change }).success).toBe(
    false,
  );
});

// The hand-written layer has to apply the rules that the generated schema lacks.
test.each(
  (["name", "region", "countryName"] as const).flatMap((field) =>
    nameExamples.cases.map((example) => ({ field, ...example })),
  ),
)("$field of $value is valid: $valid", ({ field, value, valid, parsed }) => {
  const result = destinationSchema.safeParse({ ...kyoto, [field]: value });

  expect(result.success).toBe(valid);
  if (result.success) expect(result.data[field]).toBe(parsed);
});

test.each(timeZoneExamples.cases)(
  "time zone $value is valid: $valid",
  ({ value, valid }) => {
    const input = { ...kyoto, timeZone: value };
    const result = destinationSchema.safeParse(input);

    expect(result.success).toBe(valid);
    // The value is kept as given.
    if (result.success) expect(result.data.timeZone).toBe(value);
  },
);
