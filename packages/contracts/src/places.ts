import { z } from "zod";
import type { Destination } from "./destination";
import { COMMON_ERRORS, type StatusesFrom } from "./errors";
import type {
  GetPlacePath,
  GetPlaceResponses,
  ListPlacesQuery,
  ListPlacesResponses,
} from "./generated/types";
import * as generated from "./generated/zod";
import type { Assert, Same } from "./type-checks";

/**
 * The generated schema, with the query trimmed first, which `openapi.yaml` only
 * describes. A lookup by ID has no such rule: use `getPlacePathSchema`.
 */
export const listPlacesInputSchema = generated.listPlacesQuerySchema.extend({
  query: z.string().trim().pipe(generated.listPlacesQuerySchema.shape.query),
});
/** What a caller sends, so `limit` can be left out. */
export type ListPlacesInput = ListPlacesQuery;

type _ListPlacesInputType = Assert<
  Same<z.input<typeof listPlacesInputSchema>, ListPlacesInput>
>;

// `check-types` fails when a code or its status here does not match
// `openapi.yaml`.

/** A search that finds nothing is not an error, so it needs no code of its own. */
export const LIST_PLACES_ERRORS =
  COMMON_ERRORS satisfies StatusesFrom<ListPlacesResponses>;

export const GET_PLACE_ERRORS = {
  ...COMMON_ERRORS,
  /** No place has the ID. */
  PLACE_NOT_FOUND: 404,
} as const satisfies StatusesFrom<GetPlaceResponses>;

// `satisfies` allows an extra code that comes from a spread, so also compare the
// codes both ways.
type _ListPlacesCodes = Assert<
  Same<keyof typeof LIST_PLACES_ERRORS, keyof StatusesFrom<ListPlacesResponses>>
>;
type _GetPlaceCodes = Assert<
  Same<keyof typeof GET_PLACE_ERRORS, keyof StatusesFrom<GetPlaceResponses>>
>;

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
