import { ApiError } from "@waypoint/contracts/errors/errors";
import { getPlacePathSchema } from "@waypoint/contracts/openapi/schema";
import {
  GET_PLACE_ERRORS,
  LIST_PLACES_ERRORS,
} from "@waypoint/contracts/places/errors";
import type { PlacesProvider } from "@waypoint/contracts/places/provider";
import { listPlacesInputSchema } from "@waypoint/contracts/places/schema";
import { MOCK_DESTINATIONS } from "../destinations/mock-data";
import { inputFrom } from "../input/input-from";
import type { MockNetwork } from "../mock-network/mock-network";
import { nameStartsWith } from "./name-match";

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
          getPlacePathSchema.safeParse(input),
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
