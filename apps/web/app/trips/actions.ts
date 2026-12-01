"use server";

import { getTripPage } from "@waypoint/trips/list/trip-page";
import { getProviders } from "@/server/providers";

/**
 * A page of trips, for the trips page to load from the browser. Anyone can POST
 * to it, so it takes only a cursor, which `listTrips` checks.
 */
export async function listTrips(cursor: string | undefined) {
  return getTripPage(getProviders().trips, cursor);
}
