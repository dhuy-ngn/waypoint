import type { Destination } from "../destination/schema";
import type { GetPlacePath } from "../openapi/types";
import type { ListPlacesInput } from "./schema";

/** Finds places that a trip can go to. */
export type PlacesProvider = {
  /**
   * The matching places, at most `limit`, or an empty list if none match.
   * Rejects with an `ApiError` from `LIST_PLACES_ERRORS`.
   */
  listPlaces(input: ListPlacesInput): Promise<Destination[]>;
  /**
   * The place with the ID. Rejects with an `ApiError` from `GET_PLACE_ERRORS`,
   * with `PLACE_NOT_FOUND` if there is none.
   */
  getPlace(input: GetPlacePath): Promise<Destination>;
};
