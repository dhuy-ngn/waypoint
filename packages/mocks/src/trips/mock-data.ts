import type { Destination } from "@waypoint/contracts/destination";
import type { Trip } from "@waypoint/contracts/trip";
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
  // Across two months in the same year.
  {
    id: "01a22881-ab2d-7f3a-8d52-6b1e4c9a0f27",
    name: "Kyoto and Hong Kong",
    destinations: [destination("Kyoto"), destination("Hong Kong")],
    startDate: "2027-05-28",
    endDate: "2027-06-04",
    archived: false,
    etag: '"1"',
  },
  // Across two months and two years.
  {
    id: "01a22881-ab2d-7c1e-9a4b-3f6d2e8b5c71",
    name: "New Year in Saigon and Da Lat",
    destinations: [destination("Ho Chi Minh City"), destination("Da Lat")],
    startDate: "2026-12-28",
    endDate: "2027-01-03",
    archived: false,
    etag: '"1"',
  },
  // One day, not archived.
  {
    id: "01a22881-ab2d-7a64-b3c8-2e7f5d1b9c40",
    name: "A day in Da Lat",
    destinations: [destination("Da Lat")],
    startDate: "2027-02-14",
    endDate: "2027-02-14",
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
