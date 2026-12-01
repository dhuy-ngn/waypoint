import { ApiError } from "@waypoint/contracts/errors";
import type { TripPage, TripRepository } from "@waypoint/contracts/trip";

/**
 * A page of the trips that are not archived, starting at the cursor, or the
 * first page without one. A link to a later page can go stale, or be edited, so
 * a cursor that is not valid gives the first page too: trying again would not
 * help. Rejects with any other error. Server only.
 */
export async function getTripPage(
  trips: Pick<TripRepository, "listTrips">,
  cursor: string | undefined,
): Promise<TripPage> {
  if (cursor === undefined) return trips.listTrips({});
  try {
    return await trips.listTrips({ cursor });
  } catch (error) {
    // Checked here, on the server: an error reaches a browser without its code.
    if (error instanceof ApiError && error.code === "INVALID_INPUT") {
      return trips.listTrips({});
    }
    throw error;
  }
}
