import { COMMON_ERRORS } from "../errors/errors";

/** A search that finds nothing is not an error, so it needs no code of its own. */
export const LIST_PLACES_ERRORS = COMMON_ERRORS;

export const GET_PLACE_ERRORS = {
  ...COMMON_ERRORS,
  /** No place has the ID. */
  PLACE_NOT_FOUND: 404,
} as const;
