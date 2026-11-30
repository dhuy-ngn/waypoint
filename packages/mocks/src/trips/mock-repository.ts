import { ApiError } from "@waypoint/contracts/errors/errors";
import { GET_TRIP_ERRORS } from "@waypoint/contracts/trip/errors";
import type { TripRepository } from "@waypoint/contracts/trip/repository";
import { getTripInputSchema } from "@waypoint/contracts/trip/schema";
import { inputFrom } from "../input/input-from";
import type { MockNetwork } from "../mock-network/mock-network";
import { MOCK_TRIPS } from "./mock-data";

/** Reads the sample trips. */
export function createMockTripRepository(network: MockNetwork): TripRepository {
  return {
    getTrip: (input) =>
      network.call("trips.getTrip", () => {
        const { id } = inputFrom(
          GET_TRIP_ERRORS,
          getTripInputSchema.safeParse(input),
        );
        const trip = MOCK_TRIPS.find((candidate) => candidate.id === id);

        if (!trip) {
          throw new ApiError(GET_TRIP_ERRORS, { code: "TRIP_NOT_FOUND" });
        }
        // A copy, so that a caller cannot change the mock data.
        return structuredClone(trip);
      }),
  };
}
