import { destinationSchema } from "@waypoint/contracts/destination/destination";
import { expect, test } from "vitest";
import { MOCK_DESTINATIONS } from "./mock-destinations";

test.each(MOCK_DESTINATIONS)("$name matches the contract", (destination) => {
  // Equal, so that a field the schema does not have fails too.
  expect(destinationSchema.parse(destination)).toEqual(destination);
});

test("each mock destination has its own ID", () => {
  const ids = MOCK_DESTINATIONS.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
});
