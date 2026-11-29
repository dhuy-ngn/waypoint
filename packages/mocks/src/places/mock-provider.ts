import { ApiError } from "@waypoint/contracts/errors/errors";
import {
  GET_PLACE_ERRORS,
  LIST_PLACES_ERRORS,
} from "@waypoint/contracts/places/errors";
import type { PlacesProvider } from "@waypoint/contracts/places/provider";
import {
  getPlaceInputSchema,
  listPlacesInputSchema,
} from "@waypoint/contracts/places/schema";
import { MOCK_DESTINATIONS } from "../destinations/mock-data";
import type { MockNetwork } from "../mock-network/mock-network";
import { nameStartsWith } from "./name-match";

type Issue = { path: PropertyKey[]; message: string };

// Takes the result of `safeParse`, so that this package does not need `zod`.
function inputFrom<Data>(
  errors: Readonly<Record<"INVALID_INPUT", number>>,
  result:
    | { success: true; data: Data }
    | { success: false; error: Error & { issues: Issue[] } },
): Data {
  if (result.success) return result.data;

  throw new ApiError(errors, {
    code: "INVALID_INPUT",
    message: result.error.issues
      .map(({ path, message }) => `${path.map(String).join(".")}: ${message}`)
      .join("; "),
    cause: result.error,
  });
}

/** Searches and looks up the mock destinations. */
export function createMockPlacesProvider(network: MockNetwork): PlacesProvider {
  return {
    listPlaces: (input) =>
      network.call("places.listPlaces", () => {
        const { query, limit } = inputFrom(
          LIST_PLACES_ERRORS,
          listPlacesInputSchema.safeParse(input),
        );
        const matches = MOCK_DESTINATIONS.filter(({ name }) =>
          nameStartsWith(name, query),
        );
        // A copy, so that a caller cannot change the mock data.
        return structuredClone(matches.slice(0, limit));
      }),

    getPlace: (input) =>
      network.call("places.getPlace", () => {
        const { id } = inputFrom(
          GET_PLACE_ERRORS,
          getPlaceInputSchema.safeParse(input),
        );
        const place = MOCK_DESTINATIONS.find(
          (candidate) => candidate.id === id,
        );

        if (!place) {
          throw new ApiError(GET_PLACE_ERRORS, { code: "PLACE_NOT_FOUND" });
        }
        return structuredClone(place);
      }),
  };
}
