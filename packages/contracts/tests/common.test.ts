import { expect, test } from "vitest";
import { idSchema, isoDateSchema, localTimeSchema } from "../src/common";

test("accepts a lowercase UUID v7 as an ID", () => {
  const id = "01a227bf-2edb-7660-8266-d23b80fb5bd2";
  expect(idSchema.safeParse(id).success).toBe(true);
});

test.each([
  ["uppercase", "01A227BF-2EDB-7660-8266-D23B80FB5BD2"],
  ["UUID v4", "3e09b1cc-7327-47c5-8167-6e805342cf27"],
  ["nil UUID", "00000000-0000-0000-0000-000000000000"],
  ["name", "trip-1"],
  ["empty string", ""],
])("rejects an ID that is a %s", (_, value) => {
  expect(idSchema.safeParse(value).success).toBe(false);
});

test.each(["2026-12-01", "2028-02-29"])("accepts the date %s", (value) => {
  expect(isoDateSchema.safeParse(value).success).toBe(true);
});

test.each([
  "2026-02-29",
  "2026-02-30",
  "2026-13-01",
  "2026-1-5",
  "2026-12-01T00:00:00Z",
])("rejects the date %s", (value) => {
  expect(isoDateSchema.safeParse(value).success).toBe(false);
});

test.each(["00:00", "09:30", "23:59"])("accepts the time %s", (value) => {
  expect(localTimeSchema.safeParse(value).success).toBe(true);
});

test.each(["24:00", "9:30", "09:60", "09:30:00", "09:30Z"])(
  "rejects the time %s",
  (value) => {
    expect(localTimeSchema.safeParse(value).success).toBe(false);
  },
);
