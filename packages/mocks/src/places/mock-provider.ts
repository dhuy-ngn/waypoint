import { ApiError } from "@waypoint/contracts/errors/errors";
import { SEARCH_PLACES_ERRORS } from "@waypoint/contracts/places/errors";
import type { PlacesProvider } from "@waypoint/contracts/places/provider";
import { searchPlacesInputSchema } from "@waypoint/contracts/places/schema";
import { MOCK_DESTINATIONS } from "../destinations/mock-data";
import type { MockNetwork } from "../mock-network/mock-network";
import { nameStartsWith } from "./name-match";

/** Searches the mock destinations by the start of their names. */
export function createMockPlacesProvider(network: MockNetwork): PlacesProvider {
  return {
    searchPlaces: (input) =>
      network.call("places.searchPlaces", () => {
        const parsed = searchPlacesInputSchema.safeParse(input);

        if (!parsed.success) {
          throw new ApiError(SEARCH_PLACES_ERRORS, {
            code: "INVALID_INPUT",
            message: parsed.error.issues
              .map(({ path, message }) => `${path.join(".")}: ${message}`)
              .join("; "),
            cause: parsed.error,
          });
        }

        const { query, limit } = parsed.data;
        const matches = MOCK_DESTINATIONS.filter(({ name }) =>
          nameStartsWith(name, query),
        );
        // A copy, so that a caller cannot change the mock data.
        return structuredClone(matches.slice(0, limit));
      }),
  };
}
