import type { Destination } from "../destination/schema";
import type { SearchPlacesInput } from "./schema";

/** Finds places that a trip can go to. */
export type PlacesProvider = {
  /**
   * The matching places, at most `limit`, or an empty list if none match.
   * Rejects with an `ApiError` from `SEARCH_PLACES_ERRORS`.
   */
  searchPlaces(input: SearchPlacesInput): Promise<Destination[]>;
};
