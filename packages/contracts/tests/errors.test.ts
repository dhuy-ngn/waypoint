import { expect, test } from "vitest";
import { ApiError, errorCodeSchema } from "../src/errors";

test("an API error keeps its code, message, and cause", () => {
  const cause = new Error("timed out");
  const error = new ApiError("UNAVAILABLE", "Try again", { cause });

  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({
    name: "ApiError",
    code: "UNAVAILABLE",
    message: "Try again",
    cause,
  });
});

test("accepts only known error codes", () => {
  expect(errorCodeSchema.safeParse("NOT_FOUND").success).toBe(true);
  expect(errorCodeSchema.safeParse("INTERNAL_ERROR").success).toBe(true);
  expect(errorCodeSchema.safeParse("not_found").success).toBe(false);
  expect(errorCodeSchema.safeParse("TIMEOUT").success).toBe(false);
});
