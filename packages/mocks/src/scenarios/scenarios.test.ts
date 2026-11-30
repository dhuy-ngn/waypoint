import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
import { createMockTripRepository } from "../trips/mock-repository";
import { MOCK_SCENARIOS } from "./scenarios";

const placesIn = (scenario: keyof typeof MOCK_SCENARIOS) =>
  createMockPlacesProvider(
    createMockNetwork({ latencyMs: 0, errors: MOCK_SCENARIOS[scenario] }),
  );

test("places-down makes valid searches and lookups unavailable", async () => {
  const places = placesIn("places-down");
  const unavailable = { code: "UNAVAILABLE", status: 503 };

  await expect(places.listPlaces({ query: "Kyoto" })).rejects.toMatchObject(
    unavailable,
  );
  await expect(places.getPlace({ id: "1857910" })).rejects.toMatchObject(
    unavailable,
  );
});

test("place-not-found fails a lookup of a real ID, but not search", async () => {
  const places = placesIn("place-not-found");

  await expect(places.getPlace({ id: "1857910" })).rejects.toMatchObject({
    code: "PLACE_NOT_FOUND",
    status: 404,
  });
  await expect(places.listPlaces({ query: "Kyoto" })).resolves.toHaveLength(1);
});

test("trip-not-found fails getting a real trip", async () => {
  const trips = createMockTripRepository(
    createMockNetwork({
      latencyMs: 0,
      errors: MOCK_SCENARIOS["trip-not-found"],
    }),
  );

  await expect(
    trips.getTrip({ id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c" }),
  ).rejects.toMatchObject({ code: "TRIP_NOT_FOUND", status: 404 });
});

test("trips-down makes the list and getting a trip unavailable", async () => {
  const trips = createMockTripRepository(
    createMockNetwork({ latencyMs: 0, errors: MOCK_SCENARIOS["trips-down"] }),
  );
  const unavailable = { code: "UNAVAILABLE", status: 503 };

  await expect(trips.listTrips({})).rejects.toMatchObject(unavailable);
  await expect(
    trips.getTrip({ id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c" }),
  ).rejects.toMatchObject(unavailable);
});
