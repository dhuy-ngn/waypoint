import { COMMON_ERRORS } from "../errors/errors";

export const GET_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  /** No trip has the ID. */
  TRIP_NOT_FOUND: 404,
} as const;
