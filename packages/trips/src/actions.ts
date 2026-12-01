"use server";

import { getProviders } from "@waypoint/providers/providers";
import { getTripPage } from "./_lib/trip-page";

/**
 * A page of trips, for the list to load from the browser. Anyone can POST to
 * it, so it takes only a cursor, which `listTrips` checks.
 */
export async function listTrips(cursor: string | undefined) {
  return getTripPage(getProviders().trips, cursor);
}
