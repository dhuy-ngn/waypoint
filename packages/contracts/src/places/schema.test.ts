import type { z } from "zod";
import { expect, expectTypeOf, test } from "vitest";
import { getPlacePathSchema } from "../openapi/schema";
import queryExamples from "./query-examples.json";
import { type ListPlacesInput, listPlacesInputSchema } from "./schema";

test("trims the query and returns 10 places unless asked otherwise", () => {
  expect(listPlacesInputSchema.parse({ query: "  Kyoto " })).toEqual({
    query: "Kyoto",
    limit: 10,
  });
});

test.each([
  ["a query of 2 characters", { query: "Da" }],
  ["a query of 200 characters", { query: "a".repeat(200) }],
  ["a limit of 1", { query: "Kyoto", limit: 1 }],
  ["a limit of 20", { query: "Kyoto", limit: 20 }],
])("accepts %s", (_, input) => {
  expect(listPlacesInputSchema.safeParse(input).success).toBe(true);
});

test.each([
  ["no query", {}],
  ["a query of 1 character", { query: "D" }],
  ["a query that is short once trimmed", { query: "  D  " }],
  ["a query over 200 characters", { query: "a".repeat(201) }],
  ["a limit of 0", { query: "Kyoto", limit: 0 }],
  ["a limit over 20", { query: "Kyoto", limit: 21 }],
  ["a limit that is not whole", { query: "Kyoto", limit: 1.5 }],
  ["a limit given as text", { query: "Kyoto", limit: "5" }],
])("rejects %s", (_, input) => {
  expect(listPlacesInputSchema.safeParse(input).success).toBe(false);
});

test("a lookup takes a place ID as text", () => {
  expect(getPlacePathSchema.parse({ id: "1857910" })).toEqual({
    id: "1857910",
  });
});

test.each([
  ["no ID", {}],
  ["an empty ID", { id: "" }],
  ["an ID that is a number", { id: 1857910 }],
])("a lookup rejects %s", (_, input) => {
  expect(getPlacePathSchema.safeParse(input).success).toBe(false);
});

test.each(queryExamples.cases)(
  "the query $value is valid: $valid",
  ({ value, valid, parsed }) => {
    const result = listPlacesInputSchema.safeParse({ query: value });

    expect(result.success).toBe(valid);
    if (result.success) expect(result.data.query).toBe(parsed);
  },
);

// Checked by `check-types`, not when the tests run.
test("the schema takes the input type from openapi.yaml", () => {
  expectTypeOf<
    z.input<typeof listPlacesInputSchema>
  >().toEqualTypeOf<ListPlacesInput>();
});
