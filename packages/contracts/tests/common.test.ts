import { expect, test } from "vitest";
import {
  idSchema,
  isoDateSchema,
  localTimeSchema,
  utcDateTimeSchema,
} from "../src/common";

test("an ID cannot be empty", () => {
  expect(idSchema.safeParse("trip-1").success).toBe(true);
  expect(idSchema.safeParse("").success).toBe(false);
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

test.each(["2026-12-01T02:00:00Z", "2026-12-01T02:00:00.123Z"])(
  "accepts the UTC moment %s",
  (value) => {
    expect(utcDateTimeSchema.safeParse(value).success).toBe(true);
  },
);

test.each([
  "2026-12-01T09:00:00+07:00",
  "2026-12-01T02:00:00+00:00",
  "2026-12-01T02:00:00",
  "2026-02-30T02:00:00Z",
  "2026-12-01",
])("rejects the UTC moment %s", (value) => {
  expect(utcDateTimeSchema.safeParse(value).success).toBe(false);
});
