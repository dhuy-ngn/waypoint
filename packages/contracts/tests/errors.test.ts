import { expect, test } from "vitest";
import { ContractError, errorCodeSchema } from "../src/errors";

test("a contract error keeps its code, message, and cause", () => {
  const cause = new Error("timed out");
  const error = new ContractError("unavailable", "Try again", { cause });

  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({
    name: "ContractError",
    code: "unavailable",
    message: "Try again",
    cause,
  });
});

test("accepts only known error codes", () => {
  expect(errorCodeSchema.safeParse("not_found").success).toBe(true);
  expect(errorCodeSchema.safeParse("timeout").success).toBe(false);
});
