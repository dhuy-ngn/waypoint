import { z } from "zod";
import { destinationSchema } from "./destination";
import { COMMON_ERRORS, type StatusesFrom } from "./errors";
import type {
  GetTripPath,
  GetTripResponses,
  ListTripsQuery,
  ListTripsResponses,
  Trip,
  TripPage,
} from "./generated/types";
import * as generated from "./generated/zod";
import type { Assert, Same } from "./type-checks";

export type { Trip, TripPage };

// The shapes and most limits come from `openapi.yaml`. This adds the rules that
// the file only describes. A trip request has none: use `listTripsQuerySchema`
// and `getTripPathSchema`.

// The file cannot express it: it sets the dates apart by less than this.
const MAX_TRIP_YEARS = 10;

/**
 * A trip, so far without its days and budget. To reuse its fields, start from
 * `z.object(tripSchema.shape)`, as `pick` and `omit` throw on a schema with
 * extra checks. Such a copy does not check the dates.
 *
 * The length check uses the built-in `Temporal`, so parse a trip on the server
 * only for now: in a browser without it, parsing throws (ADR 0021).
 */
export const tripSchema = generated.tripSchema
  .extend({
    name: z.string().trim().pipe(generated.tripNameSchema),
    // The destinations' own rules, then the file's limits on the list.
    destinations: z
      .array(destinationSchema)
      .pipe(generated.tripSchema.shape.destinations),
    // `abort` stops the date check below from running on a date that is not
    // real, which would make `Temporal` throw.
    startDate: z.iso.date({ abort: true }),
    endDate: z.iso.date({ abort: true }),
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

export const tripPageSchema = generated.tripPageSchema.extend({
  trips: z.array(tripSchema),
});

type _TripType = Assert<Same<z.output<typeof tripSchema>, Trip>>;
type _TripPageType = Assert<Same<z.output<typeof tripPageSchema>, TripPage>>;

// `check-types` fails when a code or its status here does not match
// `openapi.yaml`.

/** A list with no trips is not an error, so it needs no code of its own. */
export const LIST_TRIPS_ERRORS =
  COMMON_ERRORS satisfies StatusesFrom<ListTripsResponses>;

export const GET_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  /** No trip has the ID. */
  TRIP_NOT_FOUND: 404,
} as const satisfies StatusesFrom<GetTripResponses>;

// `satisfies` allows an extra code that comes from a spread, so also compare the
// codes both ways.
type _ListTripsCodes = Assert<
  Same<keyof typeof LIST_TRIPS_ERRORS, keyof StatusesFrom<ListTripsResponses>>
>;
type _GetTripCodes = Assert<
  Same<keyof typeof GET_TRIP_ERRORS, keyof StatusesFrom<GetTripResponses>>
>;

/** Reads trips. */
export type TripRepository = {
  /**
   * A page of either the archived trips or the others, with the latest start
   * date first, and trips that start on the same date in order of their IDs.
   * A cursor works only with the `archived` value that it came from: with the
   * other one, the input is invalid. Rejects with an `ApiError` from
   * `LIST_TRIPS_ERRORS`.
   */
  listTrips(input: ListTripsQuery): Promise<TripPage>;
  /**
   * The trip with the ID, archived or not. Rejects with an `ApiError` from
   * `GET_TRIP_ERRORS`, with `TRIP_NOT_FOUND` if there is none.
   */
  getTrip(input: GetTripPath): Promise<Trip>;
};
