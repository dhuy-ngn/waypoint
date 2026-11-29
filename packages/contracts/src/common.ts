import { z } from "zod";

/**
 * The ID of something Waypoint creates: a lowercase UUID v7 (ADR 0015). IDs from
 * outside services keep their own format, so do not use this for them.
 */
export const idSchema = z.uuidv7().lowercase();

/** A calendar date, `YYYY-MM-DD`. It is not a moment, so it has no time zone. */
export const isoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof isoDateSchema>;

/** A wall-clock time, `HH:mm`, at the place it refers to. */
export const localTimeSchema = z.iso.time({ precision: -1 });
export type LocalTime = z.infer<typeof localTimeSchema>;
