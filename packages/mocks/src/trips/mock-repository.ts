import { randomUUIDv7 } from "node:crypto";
import type { Destination } from "@waypoint/contracts/destination";
import { ApiError } from "@waypoint/contracts/errors";
import {
  getTripPathSchema,
  listTripsQuerySchema,
} from "@waypoint/contracts/generated/zod";
import type { PlacesProvider } from "@waypoint/contracts/places";
import {
  CREATE_TRIP_ERRORS,
  createTripInputSchema,
  GET_TRIP_ERRORS,
  LIST_TRIPS_ERRORS,
  type Trip,
  type TripRepository,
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

// What a failed lookup of a destination means for creating a trip.
function createTripErrorFrom(failure: unknown): ApiError {
  const placeCode = failure instanceof ApiError ? failure.code : undefined;
  const code =
    placeCode === "PLACE_NOT_FOUND"
      ? "DESTINATION_NOT_FOUND"
      : placeCode === "UNAVAILABLE"
        ? "UNAVAILABLE"
        : // Such as a fault in the places provider, which a caller cannot fix.
          "INTERNAL_ERROR";

  return new ApiError(CREATE_TRIP_ERRORS, { code, cause: failure });
}

// The places with the IDs, in their order. Each ID is looked up once.
async function destinationsWithIds(
  places: PlacesProvider,
  ids: readonly string[],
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
      throw createTripErrorFrom(result.reason);
    }
    // A copy for each, as the same place can come up more than once.
    return structuredClone(result.value);
  });
}

/**
 * Reads and creates trips, starting from the sample trips, or the trips given.
 * New trips are kept in memory, by this repository only. `places` looks up
 * their destinations.
 */
export function createMockTripRepository(
  network: MockNetwork,
  places: PlacesProvider,
  startingTrips: readonly Trip[] = MOCK_TRIPS,
): TripRepository {
  // A list of its own, so that a new trip does not change the one given.
  const allTrips = [...startingTrips];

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
          createTripInputSchema.safeParse(input),
        );
        const trip: Trip = {
          // Made on the server, as `node:crypto` is not in a browser.
          id: randomUUIDv7(),
          name,
          destinations: await destinationsWithIds(places, destinationIds),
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
  };
}
