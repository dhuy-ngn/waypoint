import { expect, test } from "vitest";
import { timeZoneSchema } from "../src/time-zone";

test.each([
  "Asia/Tokyo",
  "Asia/Ho_Chi_Minh",
  "Asia/Bangkok",
  "America/Argentina/Salta",
  "America/Port-au-Prince",
])("accepts %s and keeps it as given", (value) => {
  expect(timeZoneSchema.parse(value)).toBe(value);
});

test.each([
  "+09:00",
  "EST",
  "UTC",
  "Etc/GMT+9",
  "etc/utc",
  "Mars/Olympus_Mons",
  " Asia/Tokyo",
  "",
])("rejects %j", (value) => {
  expect(timeZoneSchema.safeParse(value).success).toBe(false);
});
