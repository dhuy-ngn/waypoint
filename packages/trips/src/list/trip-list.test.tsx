import { render, screen, within } from "@testing-library/react";
import type { Trip } from "@waypoint/contracts/trip";
import { expect, test } from "vitest";
import { TripList } from "./trip-list";

const tripNamed = (id: string, name: string): Trip => ({
  id,
  name,
  destinations: [
    {
      id: "1857910",
      name: "Kyoto",
      countryCode: "JP",
      coordinates: { latitude: 35.02107, longitude: 135.75385 },
      timeZone: "Asia/Tokyo",
    },
  ],
  startDate: "2027-04-02",
  endDate: "2027-04-11",
  archived: false,
  etag: '"1"',
});

const trips = [
  tripNamed("01a22881-ab2c-7850-aff2-27fd3214e9ca", "Spring in Japan"),
  tripNamed("01a22881-ab2c-7244-b8f1-4689c2c90836", "Autumn in Kyoto"),
];

const tripHref = (id: string) => `/trips/${id}`;

test("shows a card for each trip, in order, linking to it", () => {
  render(<TripList trips={trips} today="2026-12-01" tripHref={tripHref} />);

  const cards = screen.getAllByRole("heading", { level: 2 });
  expect(cards.map((card) => card.textContent)).toEqual([
    "Spring in Japan",
    "Autumn in Kyoto",
  ]);
  expect(within(cards[1] ?? document.body).getByRole("link")).toHaveProperty(
    "href",
    "http://localhost:3000/trips/01a22881-ab2c-7244-b8f1-4689c2c90836",
  );
});

test("links to the next page when there is one", () => {
  render(
    <TripList
      trips={trips}
      today="2026-12-01"
      tripHref={tripHref}
      nextPageHref="/trips?cursor=abc"
    />,
  );

  const pages = screen.getByRole("navigation", { name: "Trip pages" });
  expect(within(pages).getByRole("link", { name: "Next page" })).toHaveProperty(
    "href",
    "http://localhost:3000/trips?cursor=abc",
  );
});

test("has no page links on the last page", () => {
  render(<TripList trips={trips} today="2026-12-01" tripHref={tripHref} />);

  expect(screen.queryByRole("navigation")).toBeNull();
});
