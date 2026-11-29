import { expect, test } from "vitest";
import { opaqueIdSchema, uuidV7IdSchema } from "../src/id";

test("accepts a lowercase UUID v7 as an ID", () => {
  const id = "01a227bf-2edb-7660-8266-d23b80fb5bd2";
  expect(uuidV7IdSchema.safeParse(id).success).toBe(true);
});

test.each([
  ["uppercase", "01A227BF-2EDB-7660-8266-D23B80FB5BD2"],
  ["UUID v4", "3e09b1cc-7327-47c5-8167-6e805342cf27"],
  ["nil UUID", "00000000-0000-0000-0000-000000000000"],
  ["name", "trip-1"],
  ["empty string", ""],
])("rejects an ID that is a %s", (_, value) => {
  expect(uuidV7IdSchema.safeParse(value).success).toBe(false);
});

test.each(["1857910", "trip-1", "01A227BF-2EDB-7660-8266-D23B80FB5BD2"])(
  "an opaque ID keeps %s as given",
  (value) => {
    expect(opaqueIdSchema.parse(value)).toBe(value);
  },
);

test.each([
  ["empty string", ""],
  ["number", 1857910],
])("rejects an opaque ID that is a %s", (_, value) => {
  expect(opaqueIdSchema.safeParse(value).success).toBe(false);
});
