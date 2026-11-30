import type { GetTripInput, Trip } from "./schema";

/** Reads trips. */
export type TripRepository = {
  /**
   * The trip with the ID, archived or not. Rejects with an `ApiError` from
   * `GET_TRIP_ERRORS`, with `TRIP_NOT_FOUND` if there is none.
   */
  getTrip(input: GetTripInput): Promise<Trip>;
};
