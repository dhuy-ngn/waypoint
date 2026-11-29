import { z } from "zod";

// The places service finds nothing for one character. The maximum is ours.
const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 200;

const DEFAULT_SEARCH_LIMIT = 10;
const MAX_SEARCH_LIMIT = 20;

export const searchPlacesInputSchema = z.object({
  query: z.string().trim().min(MIN_QUERY_LENGTH).max(MAX_QUERY_LENGTH),
  /** The most places to return. */
  limit: z.int().positive().max(MAX_SEARCH_LIMIT).default(DEFAULT_SEARCH_LIMIT),
});
/** What a caller sends, so `limit` can be left out. */
export type SearchPlacesInput = z.input<typeof searchPlacesInputSchema>;
