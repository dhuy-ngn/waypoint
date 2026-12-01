import { ApiError } from "@waypoint/contracts/errors";
import {
  GET_PLACE_ERRORS,
  LIST_PLACES_ERRORS,
} from "@waypoint/contracts/places";
import {
  CREATE_TRIP_ERRORS,
  GET_TRIP_ERRORS,
  LIST_TRIPS_ERRORS,
} from "@waypoint/contracts/trip";
import type { MockNetworkOptions } from "../mock-network/mock-network";

/**
 * Named sets of errors, for testing locally (ADR 0016). Pass one to
 * `createMockNetwork` as `errors`.
 */
export const MOCK_SCENARIOS = {
  "places-down": {
    "places.listPlaces": new ApiError(LIST_PLACES_ERRORS, {
      code: "UNAVAILABLE",
    }),
    "places.getPlace": new ApiError(GET_PLACE_ERRORS, { code: "UNAVAILABLE" }),
  },
  "place-not-found": {
    "places.getPlace": new ApiError(GET_PLACE_ERRORS, {
      code: "PLACE_NOT_FOUND",
    }),
  },
  "trips-down": {
    "trips.listTrips": new ApiError(LIST_TRIPS_ERRORS, { code: "UNAVAILABLE" }),
    "trips.createTrip": new ApiError(CREATE_TRIP_ERRORS, {
      code: "UNAVAILABLE",
    }),
    "trips.getTrip": new ApiError(GET_TRIP_ERRORS, { code: "UNAVAILABLE" }),
  },
  "destination-not-found": {
    "trips.createTrip": new ApiError(CREATE_TRIP_ERRORS, {
      code: "DESTINATION_NOT_FOUND",
    }),
  },
  "trip-not-found": {
    "trips.getTrip": new ApiError(GET_TRIP_ERRORS, { code: "TRIP_NOT_FOUND" }),
  },
} satisfies Record<string, NonNullable<MockNetworkOptions["errors"]>>;
