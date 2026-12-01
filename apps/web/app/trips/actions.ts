"use server";

import { getProviders } from "@waypoint/providers/providers";
import { getTripPage } from "@waypoint/trips/list/trip-page";

/**
 * A page of trips, for the trips page to load from the browser. Anyone can POST
 * to it, so it takes only a cursor, which `listTrips` checks.
 */
export async function listTrips(cursor: string | undefined) {
  return getTripPage(getProviders().trips, cursor);
}
