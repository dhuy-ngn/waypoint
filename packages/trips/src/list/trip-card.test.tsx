import { render, screen, within } from "@testing-library/react";
import type { Destination } from "@waypoint/contracts/destination";
import type { Trip } from "@waypoint/contracts/trip";
import { expect, test } from "vitest";
import { TripCard } from "./trip-card";

const place = (id: string, name: string): Destination => ({
  id,
  name,
  countryCode: "VN",
  coordinates: { latitude: 21.0245, longitude: 105.84117 },
  timeZone: "Asia/Ho_Chi_Minh",
});

const trip: Trip = {
  id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c",
  name: "Hanoi and Da Lat",
  destinations: [
    place("1581130", "Hanoi"),
    place("1584071", "Da Lat"),
    place("1581130", "Hanoi"),
  ],
  startDate: "2027-03-01",
  endDate: "2027-03-08",
  archived: false,
  etag: '"1"',
};

test("names the trip with a heading that links to it", () => {
  render(<TripCard trip={trip} today="2026-12-01" href="/trips/a" />);

  const heading = screen.getByRole("heading", { name: "Hanoi and Da Lat" });
  expect(
    within(heading).getByRole("link", { name: "Hanoi and Da Lat" }),
  ).toHaveProperty("href", "http://localhost:3000/trips/a");
});

test("shows the dates", () => {
  render(<TripCard trip={trip} today="2026-12-01" href="/trips/a" />);

  // Testing Library reads the thin spaces around the dash as normal ones.
  expect(screen.getByText("1 – 8 Mar 2027")).toBeDefined();
});

test("lists the destinations in order, with returns", () => {
  render(<TripCard trip={trip} today="2026-12-01" href="/trips/a" />);

  const list = screen.getByRole("list", { name: "Destinations" });
  // Without the arrows between them, which screen readers skip.
  expect(
    within(list)
      .getAllByRole("listitem")
      .map((item) => item.textContent?.replace("→", "").trim()),
  ).toEqual(["Hanoi", "Da Lat", "Hanoi"]);
});

test.each([
  ["Upcoming", "2027-02-28"],
  ["Ongoing", "2027-03-01"],
  ["Ongoing", "2027-03-08"],
  ["Past", "2027-03-09"],
])("shows %s on %s", (label, today) => {
  render(<TripCard trip={trip} today={today} href="/trips/a" />);

  expect(screen.getByText(label)).toBeDefined();
});
