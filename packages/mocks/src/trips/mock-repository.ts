import { randomUUIDv7 } from "node:crypto";
import type { Destination } from "@waypoint/contracts/destination";
import { ApiError } from "@waypoint/contracts/errors";
import {
  getTripPathSchema,
  listTripsQuerySchema,
} from "@waypoint/contracts/generated/zod";
import type { PlacesProvider } from "@waypoint/contracts/places";
import {
  ARCHIVE_TRIP_ERRORS,
  CREATE_TRIP_ERRORS,
  DELETE_TRIP_ERRORS,
  GET_TRIP_ERRORS,
  LIST_TRIPS_ERRORS,
  RESTORE_TRIP_ERRORS,
  type Trip,
  type TripChange,
  type TripRepository,
  tripChangeSchema,
  tripInputSchema,
  UPDATE_TRIP_ERRORS,
  updateTripInputSchema,
} from "@waypoint/contracts/trip";
import { inputFrom } from "../input/input-from";
import type { MockNetwork } from "../mock-network/mock-network";
import { MOCK_TRIPS } from "./mock-data";

// A cursor holds the `archived` filter, then the start date and ID of the last
// trip on its page. So the next page is right even if that trip is gone.
const CURSOR_REGEX = /^(true|false)\.(\d{4}-\d{2}-\d{2})\.([0-9a-f-]{36})$/;

type Position = Pick<Trip, "startDate" | "id">;

// Latest start date first, then by ID. Both are text that sorts correctly.
function compareTrips(a: Position, b: Position): number {
  if (a.startDate !== b.startDate) return a.startDate > b.startDate ? -1 : 1;
  if (a.id !== b.id) return a.id < b.id ? -1 : 1;
  return 0;
}

function positionFrom(cursor: string, archived: boolean): Position {
  const [, filter, startDate, id] = CURSOR_REGEX.exec(cursor) ?? [];

  if (filter !== String(archived) || !startDate || !id) {
    throw new ApiError(LIST_TRIPS_ERRORS, {
      code: "INVALID_INPUT",
      message: "cursor: Not a cursor for this list",
    });
  }
  return { startDate, id };
}

type LookupErrors = Readonly<
  Record<"DESTINATION_NOT_FOUND" | "UNAVAILABLE" | "INTERNAL_ERROR", number>
>;
type ChangeErrors = Readonly<
  Record<"INVALID_INPUT" | "TRIP_NOT_FOUND" | "TRIP_CHANGED", number>
>;

// What a failed lookup of a destination means for creating or updating a trip.
function lookupErrorFrom(errors: LookupErrors, failure: unknown): ApiError {
  const placeCode = failure instanceof ApiError ? failure.code : undefined;
  const code =
    placeCode === "PLACE_NOT_FOUND"
      ? "DESTINATION_NOT_FOUND"
      : placeCode === "UNAVAILABLE"
        ? "UNAVAILABLE"
        : // Such as a fault in the places provider, which a caller cannot fix.
          "INTERNAL_ERROR";

  return new ApiError(errors, { code, cause: failure });
}

// The places with the IDs, in their order. Each ID is looked up once.
async function destinationsWithIds(
  places: PlacesProvider,
  ids: readonly string[],
  errors: LookupErrors,
): Promise<Destination[]> {
  const lookups = new Map<string, Promise<Destination>>();
  const results = await Promise.allSettled(
    ids.map((id) => {
      const lookup = lookups.get(id) ?? places.getPlace({ id });
      lookups.set(id, lookup);
      return lookup;
    }),
  );

  // The results are in the order of the IDs, so the first failure in that order
  // decides the error, however quick each lookup was.
  return results.map((result) => {
    if (result.status === "rejected") {
      throw lookupErrorFrom(errors, result.reason);
    }
    // A copy for each, as the same place can come up more than once.
    return structuredClone(result.value);
  });
}

// The number in the old `etag`, plus one. Sample and new trips start at "1".
// Another `etag` starts again at "1", which still differs from it.
function nextEtag(etag: string): string {
  const version = Number(etag.slice(1, -1));
  return `"${Number.isSafeInteger(version) ? version + 1 : 1}"`;
}

/**
 * Reads and changes trips, starting from the sample trips, or the trips given.
 * Changes are kept in memory, by this repository only. `places` looks up the
 * destinations of a new or updated trip.
 */
export function createMockTripRepository(
  network: MockNetwork,
  places: PlacesProvider,
  startingTrips: readonly Trip[] = MOCK_TRIPS,
): TripRepository {
  // A list of its own, so that a change does not change the one given.
  const allTrips = [...startingTrips];

  // The trip, if the change is based on its current version.
  const tripToChange = (errors: ChangeErrors, { id, etag }: TripChange) => {
    const index = allTrips.findIndex((candidate) => candidate.id === id);
    const trip = allTrips[index];

    if (!trip) throw new ApiError(errors, { code: "TRIP_NOT_FOUND" });
    if (trip.etag !== etag)
      throw new ApiError(errors, { code: "TRIP_CHANGED" });
    return { index, trip };
  };

  const saveAt = (index: number, trip: Trip) => {
    allTrips[index] = trip;
    // A copy, so that a caller cannot change the saved trip.
    return structuredClone(trip);
  };

  const setArchived =
    (name: string, errors: ChangeErrors, archived: boolean) =>
    (input: TripChange) =>
      network.call(name, () => {
        const change = inputFrom(errors, tripChangeSchema.safeParse(input));
        const { index, trip } = tripToChange(errors, change);

        // Already so: nothing changes, so the `etag` stays.
        if (trip.archived === archived) return structuredClone(trip);
        return saveAt(index, { ...trip, archived, etag: nextEtag(trip.etag) });
      });

  return {
    listTrips: (input) =>
      network.call("trips.listTrips", () => {
        const { archived, limit, cursor } = inputFrom(
          LIST_TRIPS_ERRORS,
          listTripsQuerySchema.safeParse(input),
        );
        const after =
          cursor === undefined ? undefined : positionFrom(cursor, archived);
        const remaining = allTrips
          .filter(
            (trip) =>
              trip.archived === archived &&
              (!after || compareTrips(trip, after) > 0),
          )
          .sort(compareTrips);
        const trips = remaining.slice(0, limit);
        const last = trips.at(-1);

        // A copy, so that a caller cannot change the mock data.
        return structuredClone({
          trips,
          ...(last &&
            remaining.length > limit && {
              nextCursor: `${archived}.${last.startDate}.${last.id}`,
            }),
        });
      }),

    createTrip: (input) =>
      network.call("trips.createTrip", async () => {
        const { name, destinationIds, startDate, endDate } = inputFrom(
          CREATE_TRIP_ERRORS,
          tripInputSchema.safeParse(input),
        );
        const trip: Trip = {
          // Made on the server, as `node:crypto` is not in a browser.
          id: randomUUIDv7(),
          name,
          destinations: await destinationsWithIds(
            places,
            destinationIds,
            CREATE_TRIP_ERRORS,
          ),
          startDate,
          endDate,
          archived: false,
          etag: '"1"',
        };

        // Saved only once every destination is found.
        allTrips.push(trip);
        // A copy, so that a caller cannot change the saved trip.
        return structuredClone(trip);
      }),

    getTrip: (input) =>
      network.call("trips.getTrip", () => {
        const { id } = inputFrom(
          GET_TRIP_ERRORS,
          getTripPathSchema.safeParse(input),
        );
        const trip = allTrips.find((candidate) => candidate.id === id);

        if (!trip) {
          throw new ApiError(GET_TRIP_ERRORS, { code: "TRIP_NOT_FOUND" });
        }
        // A copy, so that a caller cannot change the mock data.
        return structuredClone(trip);
      }),

    updateTrip: (input) =>
      network.call("trips.updateTrip", async () => {
        const { id, etag, name, destinationIds, startDate, endDate } =
          inputFrom(UPDATE_TRIP_ERRORS, updateTripInputSchema.safeParse(input));

        // Checked before the lookups, so that an outdated change fails without
        // them, and again after, as another change can be saved meanwhile.
        tripToChange(UPDATE_TRIP_ERRORS, { id, etag });
        const destinations = await destinationsWithIds(
          places,
          destinationIds,
          UPDATE_TRIP_ERRORS,
        );
        const { index, trip } = tripToChange(UPDATE_TRIP_ERRORS, { id, etag });

        return saveAt(index, {
          ...trip,
          name,
          destinations,
          startDate,
          endDate,
          etag: nextEtag(trip.etag),
        });
      }),

    archiveTrip: setArchived("trips.archiveTrip", ARCHIVE_TRIP_ERRORS, true),
    restoreTrip: setArchived("trips.restoreTrip", RESTORE_TRIP_ERRORS, false),

    deleteTrip: (input) =>
      network.call("trips.deleteTrip", () => {
        const change = inputFrom(
          DELETE_TRIP_ERRORS,
          tripChangeSchema.safeParse(input),
        );
        const { index } = tripToChange(DELETE_TRIP_ERRORS, change);

        allTrips.splice(index, 1);
      }),
  };
}
