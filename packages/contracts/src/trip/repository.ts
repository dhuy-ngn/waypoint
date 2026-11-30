import type { GetTripInput, ListTripsInput, Trip, TripPage } from "./schema";

/** Reads trips. */
export type TripRepository = {
  /**
   * A page of either the archived trips or the others, with the latest start
   * date first, and trips that start on the same date in order of their IDs.
   * A cursor works only with the `archived` value that it came from: with the
   * other one, the input is invalid. Rejects with an `ApiError` from
   * `LIST_TRIPS_ERRORS`.
   */
  listTrips(input: ListTripsInput): Promise<TripPage>;
  /**
   * The trip with the ID, archived or not. Rejects with an `ApiError` from
   * `GET_TRIP_ERRORS`, with `TRIP_NOT_FOUND` if there is none.
   */
  getTrip(input: GetTripInput): Promise<Trip>;
};
