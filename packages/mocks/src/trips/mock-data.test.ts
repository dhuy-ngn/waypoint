import { tripSchema } from "@waypoint/contracts/trip/schema";
import { expect, test } from "vitest";
import { MOCK_TRIPS } from "./mock-data";

test.each(MOCK_TRIPS)("$name matches the contract", (trip) => {
  // Equal, so that a field the schema does not have fails too.
  expect(tripSchema.parse(trip)).toEqual(trip);
});

test("each mock trip has its own ID", () => {
  const ids = MOCK_TRIPS.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
});
