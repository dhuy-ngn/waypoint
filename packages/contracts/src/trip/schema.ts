import { z } from "zod";
import { destinationSchema } from "../destination/schema";
import { etagSchema } from "../etag/schema";
import { uuidV7IdSchema } from "../id/schema";

const MAX_TRIP_NAME_LENGTH = 120;
const MAX_DESTINATIONS = 50;
const MAX_TRIP_YEARS = 10;

/**
 * A trip, so far without its days and budget. To reuse its fields, start from
 * `z.object(tripSchema.shape)`, as `pick` and `omit` throw on a schema with
 * extra checks. Such a copy does not check the dates.
 *
 * The length check uses the built-in `Temporal`, so parse a trip on the server
 * only for now: in a browser without it, parsing throws (ADR 0021).
 */
export const tripSchema = z
  .object({
    id: uuidV7IdSchema,
    name: z.string().trim().min(1).max(MAX_TRIP_NAME_LENGTH),
    /** In visiting order. The same place can come up more than once. */
    destinations: z.array(destinationSchema).min(1).max(MAX_DESTINATIONS),
    // `abort` stops the date check below from running on a date that is not
    // real, which would make `Temporal` throw.
    startDate: z.iso.date({ abort: true }),
    /** The last day of the trip, so it equals `startDate` for a one-day trip. */
    endDate: z.iso.date({ abort: true }),
    /** Kept apart from the status, which comes from the dates. */
    archived: z.boolean(),
    etag: etagSchema,
  })
  .superRefine(({ startDate, endDate }, context) => {
    const addIssue = (message: string) =>
      context.addIssue({ code: "custom", path: ["endDate"], message });

    // `YYYY-MM-DD` text sorts in date order.
    if (endDate < startDate) {
      addIssue("The end date is before the start date");
    } else if (
      // Counting back from the end gives a trip that starts on 29 February
      // until 28 February, 10 years later. Adding to the start would not.
      Temporal.PlainDate.compare(
        Temporal.PlainDate.from(endDate).subtract({ years: MAX_TRIP_YEARS }),
        startDate,
      ) >= 0
    ) {
      addIssue(`A trip must be shorter than ${MAX_TRIP_YEARS} years`);
    }
  });
export type Trip = z.infer<typeof tripSchema>;

export const getTripInputSchema = z.object({ id: uuidV7IdSchema });
export type GetTripInput = z.infer<typeof getTripInputSchema>;
