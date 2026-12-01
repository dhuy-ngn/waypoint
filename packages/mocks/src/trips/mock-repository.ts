import { ApiError } from "@waypoint/contracts/errors";
import {
  getTripPathSchema,
  listTripsQuerySchema,
} from "@waypoint/contracts/generated/zod";
import {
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

/** Reads the sample trips, or the trips given. */
export function createMockTripRepository(
  network: MockNetwork,
  allTrips: readonly Trip[] = MOCK_TRIPS,
): TripRepository {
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
