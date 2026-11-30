import type { Trip } from "@waypoint/contracts/trip/schema";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export type TripStatus = "upcoming" | "ongoing" | "past";

/**
 * Where a trip is in time, from its dates alone, so an archived trip has a
 * status too. The first and last days are part of the trip.
 *
 * The caller chooses whose today it is, as the date differs between time zones.
 * This only compares text, so it does not need `Temporal`.
 *
 * @param today A `YYYY-MM-DD` date. Text in another form throws a
 * `RangeError`. It is not checked that the date exists.
 */
export function getTripStatus(
  { startDate, endDate }: Pick<Trip, "startDate" | "endDate">,
  today: string,
): TripStatus {
  // Other text, such as a date with a time, would compare wrongly.
  if (!DATE_REGEX.test(today)) {
    throw new RangeError(`Not a YYYY-MM-DD date: ${today}`);
  }
  // `YYYY-MM-DD` text sorts in date order.
  if (today < startDate) return "upcoming";
  return today > endDate ? "past" : "ongoing";
}
