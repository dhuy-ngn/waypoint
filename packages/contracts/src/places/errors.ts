import { COMMON_ERRORS, type StatusesFrom } from "../errors/errors";
import type { GetPlaceResponses, ListPlacesResponses } from "../openapi/types";

// `check-types` fails when a code or its status here does not match
// `openapi.yaml`. `errors.test.ts` also fails it for a code that the file lacks.

/** A search that finds nothing is not an error, so it needs no code of its own. */
export const LIST_PLACES_ERRORS =
  COMMON_ERRORS satisfies StatusesFrom<ListPlacesResponses>;

export const GET_PLACE_ERRORS = {
  ...COMMON_ERRORS,
  /** No place has the ID. */
  PLACE_NOT_FOUND: 404,
} as const satisfies StatusesFrom<GetPlaceResponses>;
