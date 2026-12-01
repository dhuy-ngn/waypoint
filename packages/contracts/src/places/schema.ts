import { z } from "zod";
import * as openapi from "../openapi/schema";

/**
 * The generated schema, with the query trimmed first, which `openapi.yaml` only
 * describes. A lookup by ID has no such rule: use `getPlacePathSchema`.
 */
export const listPlacesInputSchema = openapi.listPlacesQuerySchema.extend({
  query: z.string().trim().pipe(openapi.listPlacesQuerySchema.shape.query),
});
/** What a caller sends, so `limit` can be left out. */
export type { ListPlacesQuery as ListPlacesInput } from "../openapi/types";
