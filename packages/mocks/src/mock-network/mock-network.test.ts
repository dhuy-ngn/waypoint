import { ApiError, COMMON_ERRORS } from "@waypoint/contracts/errors";
import { afterEach, expect, test, vi } from "vitest";
import { createMockNetwork } from "./mock-network";

const noDelay = { latencyMs: 0 };

afterEach(() => {
  vi.useRealTimers();
});

test("returns what the operation returns", async () => {
  const network = createMockNetwork(noDelay);
  await expect(network.call("a", () => 42)).resolves.toBe(42);
});

test("passes on an error from the operation", async () => {
  const error = new ApiError(COMMON_ERRORS, { code: "INVALID_INPUT" });
  const result = createMockNetwork(noDelay).call("a", () => {
    throw error;
  });
  await expect(result).rejects.toBe(error);
});

test.each([
  ["with no options, without failing", undefined, 500],
  ["as chosen", { latencyMs: 20 }, 20],
])("waits before running, %s", async (_, options, delay) => {
  vi.useFakeTimers();
  const operation = vi.fn();
  const result = createMockNetwork(options).call("a", operation);

  await vi.advanceTimersByTimeAsync(delay - 1);
  expect(operation).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(operation).toHaveBeenCalledOnce();
  await result;
});

test("rejects a listed call with its error, every time", async () => {
  const unavailable = new ApiError(COMMON_ERRORS, { code: "UNAVAILABLE" });
  const internal = new ApiError(COMMON_ERRORS, { code: "INTERNAL_ERROR" });
  const operation = vi.fn(() => 1);
  const network = createMockNetwork({
    ...noDelay,
    errors: { a: unavailable, b: internal },
  });

  await expect(network.call("a", operation)).rejects.toBe(unavailable);
  await expect(network.call("b", operation)).rejects.toBe(internal);
  await expect(network.call("a", operation)).rejects.toBe(unavailable);
  expect(operation).not.toHaveBeenCalled();
  await expect(network.call("c", operation)).resolves.toBe(1);
});

test("reads errors from a function at each call, so they can change", async () => {
  const unavailable = new ApiError(COMMON_ERRORS, { code: "UNAVAILABLE" });
  let errors = {};
  const operation = vi.fn(() => 1);
  const network = createMockNetwork({
    ...noDelay,
    errors: async () => errors,
  });

  await expect(network.call("a", operation)).resolves.toBe(1);
  errors = { a: unavailable };
  await expect(network.call("a", operation)).rejects.toBe(unavailable);
  errors = {};
  await expect(network.call("a", operation)).resolves.toBe(1);
  expect(operation).toHaveBeenCalledTimes(2);
});

test("a name that every object has is not a listed call", async () => {
  const network = createMockNetwork({ ...noDelay, errors: {} });
  await expect(network.call("toString", () => 1)).resolves.toBe(1);
});

test("counts calls by name, including failed ones, until reset", async () => {
  const network = createMockNetwork({
    ...noDelay,
    errors: { a: new ApiError(COMMON_ERRORS, { code: "UNAVAILABLE" }) },
  });
  await Promise.allSettled([
    network.call("a", () => 1),
    network.call("a", () => 1),
    network.call("b", () => 1),
  ]);

  expect(network.getCallCount("a")).toBe(2);
  expect(network.getCallCount("b")).toBe(1);
  expect(network.getCallCount("c")).toBe(0);

  network.resetCallCounts();
  expect(network.getCallCount("a")).toBe(0);
});
