import { z } from "zod";
import { placeIdSchema } from "../destination/schema";

// The places service finds nothing for one character. The maximum is ours.
const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 200;

const DEFAULT_LIST_LIMIT = 10;
const MAX_LIST_LIMIT = 20;

export const listPlacesInputSchema = z.object({
  query: z.string().trim().min(MIN_QUERY_LENGTH).max(MAX_QUERY_LENGTH),
  /** The most places to return. */
  limit: z.int().positive().max(MAX_LIST_LIMIT).default(DEFAULT_LIST_LIMIT),
});
/** What a caller sends, so `limit` can be left out. */
export type ListPlacesInput = z.input<typeof listPlacesInputSchema>;

export const getPlaceInputSchema = z.object({ id: placeIdSchema });
export type GetPlaceInput = z.infer<typeof getPlaceInputSchema>;
