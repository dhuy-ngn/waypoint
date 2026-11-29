import { z } from "zod";

export const idSchema = z.string().min(1);

/** A calendar date, `YYYY-MM-DD`. It is not a moment, so it has no time zone. */
export const isoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof isoDateSchema>;

/** A wall-clock time, `HH:mm`, at the place it refers to. */
export const localTimeSchema = z.iso.time({ precision: -1 });
export type LocalTime = z.infer<typeof localTimeSchema>;
