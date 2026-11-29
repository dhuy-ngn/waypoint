import { z } from "zod";

/**
 * The ID of something Waypoint creates: a lowercase UUID v7 (ADR 0015). IDs from
 * outside services keep their own format, so do not use this for them.
 */
export const idSchema = z.uuidv7().lowercase();
