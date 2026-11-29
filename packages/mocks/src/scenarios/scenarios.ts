import { ApiError } from "@waypoint/contracts/errors/errors";
import { SEARCH_PLACES_ERRORS } from "@waypoint/contracts/places/errors";
import type { MockNetworkOptions } from "../mock-network/mock-network";

/**
 * Named sets of errors, for testing locally (ADR 0016). Pass one to
 * `createMockNetwork` as `errors`.
 */
export const MOCK_SCENARIOS = {
  "places-down": {
    "places.searchPlaces": new ApiError(SEARCH_PLACES_ERRORS, {
      code: "UNAVAILABLE",
    }),
  },
} satisfies Record<string, NonNullable<MockNetworkOptions["errors"]>>;
