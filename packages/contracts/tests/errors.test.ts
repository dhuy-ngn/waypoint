import { expect, test } from "vitest";
import { ApiError, COMMON_ERRORS } from "../src/errors";

// Stands in for the definition of an API with a code of its own.
const GET_THING_ERRORS = { ...COMMON_ERRORS, THING_NOT_FOUND: 404 } as const;

test("an API error keeps its code, message, and cause", () => {
  const cause = new Error("timed out");
  const error = new ApiError(COMMON_ERRORS, {
    code: "UNAVAILABLE",
    message: "Try again",
    cause,
  });

  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({
    name: "ApiError",
    code: "UNAVAILABLE",
    status: 503,
    message: "Try again",
    cause,
  });
});

test("without a message or cause, the message is the code", () => {
  const error = new ApiError(GET_THING_ERRORS, { code: "THING_NOT_FOUND" });

  expect(error.message).toBe("THING_NOT_FOUND");
  expect("cause" in error).toBe(false);
});

test.each([
  ["INVALID_INPUT", 400],
  ["UNAVAILABLE", 503],
  ["INTERNAL_ERROR", 500],
  ["THING_NOT_FOUND", 404],
] as const)("%s takes the status %i from the definition", (code, status) => {
  expect(new ApiError(GET_THING_ERRORS, { code }).status).toBe(status);
});

// Checked by `check-types`, not when the tests run.
test("the types allow only the codes in the definition", () => {
  () => {
    // @ts-expect-error This definition does not have the code.
    new ApiError(COMMON_ERRORS, { code: "THING_NOT_FOUND" });
    // @ts-expect-error A misspelled code.
    new ApiError(GET_THING_ERRORS, { code: "THING_NOTFOUND" });
    // @ts-expect-error The status comes from the definition only.
    new ApiError(COMMON_ERRORS, { code: "UNAVAILABLE", status: 500 });
    // @ts-expect-error A code is required.
    new ApiError(COMMON_ERRORS, { message: "Failed" });
  };
});
