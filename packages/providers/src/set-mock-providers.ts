import type { MockNetworkOptions } from "@waypoint/mocks/mock-network/mock-network";
import {
  createMockProviders,
  type MockProviders,
} from "@waypoint/mocks/mock-providers/mock-providers";

/**
 * For tests only: makes `getProviders` give new mock providers with these
 * options, such as no latency, or the errors of a scenario, and returns them.
 * Call it before each test, so that changes from one test do not reach the next.
 */
export function setMockProviders(options: MockNetworkOptions): MockProviders {
  const providers = createMockProviders(options);
  globalThis.waypointProviders = { create: createMockProviders, providers };
  return providers;
}
