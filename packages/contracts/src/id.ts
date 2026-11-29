import { z } from "zod";

// Named for the format. An entity gets its own schema, such as `placeIdSchema`,
// so that changing its format does not rename anything else.

/** A lowercase UUID v7, the format for IDs that Waypoint creates (ADR 0015). */
export const uuidV7IdSchema = z.uuidv7().lowercase();

/** Any non-empty text. Do not read a meaning from it. */
export const opaqueIdSchema = z.string().min(1);
