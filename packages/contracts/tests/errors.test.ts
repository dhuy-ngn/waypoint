import { expect, test } from "vitest";
import { ContractError, errorCodeSchema } from "../src/errors";

test("a contract error keeps its code, message, and cause", () => {
  const cause = new Error("timed out");
  const error = new ContractError("UNAVAILABLE", "Try again", { cause });

  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({
    name: "ContractError",
    code: "UNAVAILABLE",
    message: "Try again",
    cause,
  });
});

test("accepts only known error codes", () => {
  expect(errorCodeSchema.safeParse("NOT_FOUND").success).toBe(true);
  expect(errorCodeSchema.safeParse("not_found").success).toBe(false);
  expect(errorCodeSchema.safeParse("TIMEOUT").success).toBe(false);
});
