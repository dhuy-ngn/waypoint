import { z } from "zod";
import { destinationSchema } from "./destination";
import { COMMON_ERRORS, type CodesMatch, type StatusesFrom } from "./errors";
import type {
  ArchiveTripResponses,
  CreateTripResponses,
  DeleteTripResponses,
  GetTripPath,
  GetTripResponses,
  ListTripsQuery,
  ListTripsResponses,
  RestoreTripResponses,
  Trip,
  TripInput,
  TripPage,
  UpdateTripResponses,
} from "./generated/types";
import * as generated from "./generated/zod";
import type { Assert, Same } from "./type-checks";

export type { Trip, TripInput, TripPage };

// The shapes and most limits come from `openapi.yaml`. This adds the rules that
// the file only describes. Listing and getting trips have none: use
// `listTripsQuerySchema` and `getTripPathSchema`.

// The file cannot express it: it sets the dates apart by less than this.
const MAX_TRIP_YEARS = 10;

const tripNameSchema = z.string().trim().pipe(generated.tripNameSchema);

// `abort` stops the date check below from running on a date that is not real,
// which would make `Temporal` throw.
const tripDateSchema = z.iso.date({ abort: true });

/** The rules that compare a trip's two dates. */
function checkTripDates(
  { startDate, endDate }: Pick<Trip, "startDate" | "endDate">,
  context: z.RefinementCtx,
) {
  const addIssue = (message: string) =>
    context.addIssue({ code: "custom", path: ["endDate"], message });

  // `YYYY-MM-DD` text sorts in date order.
  if (endDate < startDate) {
    addIssue("The end date is before the start date");
  } else if (
    // Counting back from the end gives a trip that starts on 29 February until
    // 28 February, 10 years later. Adding to the start would not.
    Temporal.PlainDate.compare(
      Temporal.PlainDate.from(endDate).subtract({ years: MAX_TRIP_YEARS }),
      startDate,
    ) >= 0
  ) {
    addIssue(`A trip must be shorter than ${MAX_TRIP_YEARS} years`);
  }
}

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
    name: tripNameSchema,
    // The destinations' own rules, then the file's limits on the list.
    destinations: z
      .array(destinationSchema)
      .pipe(generated.tripSchema.shape.destinations),
    startDate: tripDateSchema,
    endDate: tripDateSchema,
  })
  .superRefine(checkTripDates);

// The fields of a trip that a caller sends, before the dates are compared.
// `extend` throws on a schema with `superRefine`, so the schemas below start
// from this.
const tripInputFieldsSchema = generated.tripInputSchema.extend({
  name: tripNameSchema,
  startDate: tripDateSchema,
  endDate: tripDateSchema,
});

/**
 * What a caller sends to create a trip, or to replace one's details. Parse it
 * on the server only for now, as with `tripSchema`.
 */
export const tripInputSchema =
  tripInputFieldsSchema.superRefine(checkTripDates);

/** Which trip to change, and the version that the change is based on. */
export const tripChangeSchema = z.object({
  id: generated.uuidV7Schema,
  etag: generated.etagSchema,
});
export type TripChange = Pick<Trip, "id" | "etag">;

/** Parse it on the server only for now, as with `tripSchema`. */
export const updateTripInputSchema = tripInputFieldsSchema
  .extend(tripChangeSchema.shape)
  .superRefine(checkTripDates);
export type UpdateTripInput = TripChange & TripInput;

export const tripPageSchema = generated.tripPageSchema.extend({
  trips: z.array(tripSchema),
});

type _TripType = Assert<Same<z.output<typeof tripSchema>, Trip>>;
type _TripPageType = Assert<Same<z.output<typeof tripPageSchema>, TripPage>>;
type _TripInputType = Assert<Same<z.input<typeof tripInputSchema>, TripInput>>;
type _TripChangeType = Assert<
  Same<z.input<typeof tripChangeSchema>, TripChange>
>;
type _UpdateTripInputType = Assert<
  Same<z.input<typeof updateTripInputSchema>, UpdateTripInput>
>;

// `check-types` fails when a code or its status here does not match
// `openapi.yaml`.

// A code that several operations use is defined once, so that its status stays
// the same (ADR 0018).
const TRIP_ERRORS = {
  /** No trip has the ID. */
  TRIP_NOT_FOUND: 404,
  /** The trip changed since the `etag` that was sent. Nothing is saved. */
  TRIP_CHANGED: 412,
  /** No place has one of the destination IDs. */
  DESTINATION_NOT_FOUND: 422,
} as const;

/** A list with no trips is not an error, so it needs no code of its own. */
export const LIST_TRIPS_ERRORS =
  COMMON_ERRORS satisfies StatusesFrom<ListTripsResponses>;

export const CREATE_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  DESTINATION_NOT_FOUND: TRIP_ERRORS.DESTINATION_NOT_FOUND,
} as const satisfies StatusesFrom<CreateTripResponses>;

export const GET_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  TRIP_NOT_FOUND: TRIP_ERRORS.TRIP_NOT_FOUND,
} as const satisfies StatusesFrom<GetTripResponses>;

export const UPDATE_TRIP_ERRORS = {
  ...COMMON_ERRORS,
  ...TRIP_ERRORS,
} as const satisfies StatusesFrom<UpdateTripResponses>;

/** The same codes for archiving, restoring, and deleting a trip. */
const CHANGE_TRIP_STATE_ERRORS = {
  ...COMMON_ERRORS,
  TRIP_NOT_FOUND: TRIP_ERRORS.TRIP_NOT_FOUND,
  TRIP_CHANGED: TRIP_ERRORS.TRIP_CHANGED,
} as const;

export const ARCHIVE_TRIP_ERRORS =
  CHANGE_TRIP_STATE_ERRORS satisfies StatusesFrom<ArchiveTripResponses>;
export const RESTORE_TRIP_ERRORS =
  CHANGE_TRIP_STATE_ERRORS satisfies StatusesFrom<RestoreTripResponses>;
export const DELETE_TRIP_ERRORS =
  CHANGE_TRIP_STATE_ERRORS satisfies StatusesFrom<DeleteTripResponses>;

type _ListTripsCodes = Assert<
  CodesMatch<typeof LIST_TRIPS_ERRORS, ListTripsResponses>
>;
type _CreateTripCodes = Assert<
  CodesMatch<typeof CREATE_TRIP_ERRORS, CreateTripResponses>
>;
type _GetTripCodes = Assert<
  CodesMatch<typeof GET_TRIP_ERRORS, GetTripResponses>
>;
type _UpdateTripCodes = Assert<
  CodesMatch<typeof UPDATE_TRIP_ERRORS, UpdateTripResponses>
>;
type _ArchiveTripCodes = Assert<
  CodesMatch<typeof ARCHIVE_TRIP_ERRORS, ArchiveTripResponses>
>;
type _RestoreTripCodes = Assert<
  CodesMatch<typeof RESTORE_TRIP_ERRORS, RestoreTripResponses>
>;
type _DeleteTripCodes = Assert<
  CodesMatch<typeof DELETE_TRIP_ERRORS, DeleteTripResponses>
>;

/** Reads and changes trips. */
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
  /**
   * Saves a new trip and returns it, with a new ID and `etag`, not archived.
   * Each destination ID is looked up, and the place's details are saved in the
   * order given. If any lookup fails, nothing is saved. Rejects with an
   * `ApiError` from `CREATE_TRIP_ERRORS`, with `DESTINATION_NOT_FOUND` if no
   * place has an ID. Calling it again creates another trip.
   */
  createTrip(input: TripInput): Promise<Trip>;
  /**
   * Replaces a trip's name, destinations, and dates, as `createTrip` sets them,
   * and returns it with a new `etag`. `archived` does not change. Rejects with
   * an `ApiError` from `UPDATE_TRIP_ERRORS`, and saves nothing, if the trip is
   * gone, if its `etag` is not the one given (`TRIP_CHANGED`), or if a
   * destination lookup fails.
   */
  updateTrip(input: UpdateTripInput): Promise<Trip>;
  /**
   * Archives a trip and returns it. If it is already archived, nothing changes,
   * and it keeps its `etag`. Otherwise it gets a new one. Rejects with an
   * `ApiError` from `ARCHIVE_TRIP_ERRORS`, as `updateTrip` does.
   */
  archiveTrip(input: TripChange): Promise<Trip>;
  /** As `archiveTrip`, but makes the trip not archived. */
  restoreTrip(input: TripChange): Promise<Trip>;
  /**
   * Deletes a trip for good, archived or not. Rejects with an `ApiError` from
   * `DELETE_TRIP_ERRORS`, and deletes nothing, if the trip is gone or its
   * `etag` is not the one given.
   */
  deleteTrip(input: TripChange): Promise<void>;
};
