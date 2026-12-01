import type { ApiError } from "@waypoint/contracts/errors";

export type MockNetworkOptions = {
  /** How long every call waits. */
  latencyMs?: number;
  /** The calls that fail, by name, and the error each one rejects with. */
  errors?: Readonly<Record<string, ApiError>>;
};

/**
 * Makes a mock behave like it is behind a slow network that can fail, and counts
 * its calls. Nothing is sent over a real network.
 */
export type MockNetwork = {
  /** Counts the call, waits, then either fails or runs the operation. */
  call<Result>(
    name: string,
    operation: () => Result | Promise<Result>,
  ): Promise<Result>;
  /** Calls so far, including failed and unfinished ones. */
  getCallCount(name: string): number;
  resetCallCounts(): void;
};

export const DEFAULT_LATENCY_MS = 500;

export function createMockNetwork({
  latencyMs = DEFAULT_LATENCY_MS,
  errors = {},
}: MockNetworkOptions = {}): MockNetwork {
  const counts = new Map<string, number>();
  const getCallCount = (name: string) => counts.get(name) ?? 0;

  return {
    async call(name, operation) {
      counts.set(name, getCallCount(name) + 1);

      if (latencyMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, latencyMs));
      }

      // Fail before the operation runs, so a failed write changes nothing.
      // `hasOwn`, so that a name such as `toString` does not match by accident.
      if (Object.hasOwn(errors, name)) throw errors[name];
      return operation();
    },
    getCallCount,
    resetCallCounts: () => counts.clear(),
  };
}
