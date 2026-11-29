import { expect, test } from "vitest";
import { etagSchema } from "./schema";

test.each(['"1"', '"xyzzy"', '"a-b_c.d/e"'])("accepts %s", (value) => {
  expect(etagSchema.parse(value)).toBe(value);
});

test.each([
  ["no quotes", "xyzzy"],
  ["a weak tag", 'W/"xyzzy"'],
  ["an empty tag", '""'],
  ["a quote inside", '"a"b"'],
  ["a space", '"a b"'],
  ["nothing", ""],
])("rejects %s", (_, value) => {
  expect(etagSchema.safeParse(value).success).toBe(false);
});
