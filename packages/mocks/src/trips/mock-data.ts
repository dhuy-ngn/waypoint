import type { Destination } from "@waypoint/contracts/destination/schema";
import type { Trip } from "@waypoint/contracts/trip/schema";
import { MOCK_DESTINATIONS } from "../destinations/mock-data";

function destination(name: string): Destination {
  const found = MOCK_DESTINATIONS.find((candidate) => candidate.name === name);
  if (!found) throw new Error(`No mock destination named ${name}`);
  return found;
}

/** Sample trips for mocks. Their dates are fixed. */
export const MOCK_TRIPS: readonly Trip[] = [
  {
    id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c",
    name: "Hanoi and Da Lat",
    destinations: [
      destination("Hanoi"),
      destination("Da Lat"),
      destination("Hanoi"),
    ],
    startDate: "2027-03-01",
    endDate: "2027-03-08",
    archived: false,
    etag: '"1"',
  },
  {
    id: "01a22881-ab2c-7850-aff2-27fd3214e9ca",
    name: "Spring in Japan",
    destinations: [destination("Kyoto")],
    startDate: "2027-04-02",
    endDate: "2027-04-11",
    archived: false,
    etag: '"1"',
  },
  // One day, and archived.
  {
    id: "01a22881-ab2c-7244-b8f1-4689c2c90836",
    name: "A day in Hong Kong",
    destinations: [destination("Hong Kong")],
    startDate: "2026-05-16",
    endDate: "2026-05-16",
    archived: true,
    etag: '"1"',
  },
];
