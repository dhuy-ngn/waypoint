import { COMMON_ERRORS } from "../errors/errors";

/** A list with no trips is not an error, so it needs no code of its own. */
export const LIST_TRIPS_ERRORS = COMMON_ERRORS;

export const GET_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  /** No trip has the ID. */
  TRIP_NOT_FOUND: 404,
} as const;
