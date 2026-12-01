import { ApiError } from "@waypoint/contracts/errors";
import {
  GET_PLACE_ERRORS,
  LIST_PLACES_ERRORS,
} from "@waypoint/contracts/places";
import {
  ARCHIVE_TRIP_ERRORS,
  CREATE_TRIP_ERRORS,
  DELETE_TRIP_ERRORS,
  GET_TRIP_ERRORS,
  LIST_TRIPS_ERRORS,
  RESTORE_TRIP_ERRORS,
  UPDATE_TRIP_ERRORS,
} from "@waypoint/contracts/trip";
import type { MockErrors } from "../mock-network/mock-network";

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
    "trips.updateTrip": new ApiError(UPDATE_TRIP_ERRORS, {
      code: "UNAVAILABLE",
    }),
    "trips.archiveTrip": new ApiError(ARCHIVE_TRIP_ERRORS, {
      code: "UNAVAILABLE",
    }),
    "trips.restoreTrip": new ApiError(RESTORE_TRIP_ERRORS, {
      code: "UNAVAILABLE",
    }),
    "trips.deleteTrip": new ApiError(DELETE_TRIP_ERRORS, {
      code: "UNAVAILABLE",
    }),
  },
  "destination-not-found": {
    "trips.createTrip": new ApiError(CREATE_TRIP_ERRORS, {
      code: "DESTINATION_NOT_FOUND",
    }),
    "trips.updateTrip": new ApiError(UPDATE_TRIP_ERRORS, {
      code: "DESTINATION_NOT_FOUND",
    }),
  },
  "trip-not-found": {
    "trips.getTrip": new ApiError(GET_TRIP_ERRORS, { code: "TRIP_NOT_FOUND" }),
    "trips.updateTrip": new ApiError(UPDATE_TRIP_ERRORS, {
      code: "TRIP_NOT_FOUND",
    }),
    "trips.archiveTrip": new ApiError(ARCHIVE_TRIP_ERRORS, {
      code: "TRIP_NOT_FOUND",
    }),
    "trips.restoreTrip": new ApiError(RESTORE_TRIP_ERRORS, {
      code: "TRIP_NOT_FOUND",
    }),
    "trips.deleteTrip": new ApiError(DELETE_TRIP_ERRORS, {
      code: "TRIP_NOT_FOUND",
    }),
  },
  "trip-changed": {
    "trips.updateTrip": new ApiError(UPDATE_TRIP_ERRORS, {
      code: "TRIP_CHANGED",
    }),
    "trips.archiveTrip": new ApiError(ARCHIVE_TRIP_ERRORS, {
      code: "TRIP_CHANGED",
    }),
    "trips.restoreTrip": new ApiError(RESTORE_TRIP_ERRORS, {
      code: "TRIP_CHANGED",
    }),
    "trips.deleteTrip": new ApiError(DELETE_TRIP_ERRORS, {
      code: "TRIP_CHANGED",
    }),
  },
} satisfies Record<string, MockErrors>;

export type MockScenarioName = keyof typeof MOCK_SCENARIOS;

// `hasOwn`, so that a name such as `toString` is not a scenario.
const isScenarioName = (name: string): name is MockScenarioName =>
  Object.hasOwn(MOCK_SCENARIOS, name);

/**
 * One errors map from several scenarios. Where two of them fail the same call,
 * the later one wins. Names that are not scenarios are returned, not used.
 */
export function errorsForScenarios(names: readonly string[]): {
  errors: MockErrors;
  unknownNames: string[];
} {
  const errors: Record<string, ApiError> = {};
  const unknownNames: string[] = [];

  for (const name of names) {
    if (isScenarioName(name)) {
      Object.assign(errors, MOCK_SCENARIOS[name]);
    } else {
      unknownNames.push(name);
    }
  }
  return { errors, unknownNames };
}
