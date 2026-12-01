import { expect, test } from "vitest";
import { timeZoneSchema } from "./time-zone";
import examples from "./time-zone-examples.json";

test.each(examples.cases)("$value is valid: $valid", ({ value, valid }) => {
  const result = timeZoneSchema.safeParse(value);

  expect(result.success).toBe(valid);
  // The value is kept as given.
  if (result.success) expect(result.data).toBe(value);
});
