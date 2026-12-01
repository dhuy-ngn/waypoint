import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
import { createMockTripRepository } from "../trips/mock-repository";
import { errorsForScenarios, MOCK_SCENARIOS } from "./scenarios";

const placesIn = (scenario: keyof typeof MOCK_SCENARIOS) =>
  createMockPlacesProvider(
    createMockNetwork({ latencyMs: 0, errors: MOCK_SCENARIOS[scenario] }),
  );

const newTrip = {
  name: "Kyoto in spring",
  destinationIds: ["1857910"],
  startDate: "2027-04-01",
  endDate: "2027-04-05",
};

// One network for the trips and the places that they use, as the app would have.
const tripsIn = (scenario: keyof typeof MOCK_SCENARIOS) => {
  const network = createMockNetwork({
    latencyMs: 0,
    errors: MOCK_SCENARIOS[scenario],
  });
  return createMockTripRepository(network, createMockPlacesProvider(network));
};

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
  const trips = tripsIn("trip-not-found");

  await expect(
    trips.getTrip({ id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c" }),
  ).rejects.toMatchObject({ code: "TRIP_NOT_FOUND", status: 404 });
});

test("trips-down makes reading and changing trips unavailable", async () => {
  const trips = tripsIn("trips-down");
  const unavailable = { code: "UNAVAILABLE", status: 503 };

  await expect(trips.listTrips({})).rejects.toMatchObject(unavailable);
  await expect(
    trips.getTrip({ id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c" }),
  ).rejects.toMatchObject(unavailable);
  await expect(trips.createTrip(newTrip)).rejects.toMatchObject(unavailable);
  await expect(trips.deleteTrip(change)).rejects.toMatchObject(unavailable);
});

const change = { id: "01a22881-ab2b-72c7-bf7e-78d4aef82f9c", etag: '"1"' };

test("trip-changed fails every change to a trip, even from its version", async () => {
  const trips = tripsIn("trip-changed");
  const changed = { code: "TRIP_CHANGED", status: 412 };

  await expect(
    trips.updateTrip({ ...newTrip, ...change }),
  ).rejects.toMatchObject(changed);
  await expect(trips.archiveTrip(change)).rejects.toMatchObject(changed);
  await expect(trips.restoreTrip(change)).rejects.toMatchObject(changed);
  await expect(trips.deleteTrip(change)).rejects.toMatchObject(changed);
  // Reading still works.
  await expect(trips.getTrip(change)).resolves.toMatchObject(change);
});

test("destination-not-found fails creating a trip with real places", async () => {
  await expect(
    tripsIn("destination-not-found").createTrip(newTrip),
  ).rejects.toMatchObject({ code: "DESTINATION_NOT_FOUND", status: 422 });
});

test("places-down also stops a trip from being created", async () => {
  await expect(
    tripsIn("places-down").createTrip(newTrip),
  ).rejects.toMatchObject({ code: "UNAVAILABLE", status: 503 });
});

test("several scenarios fail all their calls together", () => {
  const { errors, unknownNames } = errorsForScenarios([
    "places-down",
    "trip-not-found",
  ]);

  expect(errors).toEqual({
    ...MOCK_SCENARIOS["places-down"],
    ...MOCK_SCENARIOS["trip-not-found"],
  });
  expect(unknownNames).toEqual([]);
});

test("where scenarios fail the same call, the later one wins", () => {
  const changedLast = errorsForScenarios(["trip-not-found", "trip-changed"]);
  const notFoundLast = errorsForScenarios(["trip-changed", "trip-not-found"]);

  expect(changedLast.errors["trips.updateTrip"]).toMatchObject({
    code: "TRIP_CHANGED",
  });
  expect(notFoundLast.errors["trips.updateTrip"]).toMatchObject({
    code: "TRIP_NOT_FOUND",
  });
});

test("returns names that are not scenarios, and fails nothing for them", () => {
  const { errors, unknownNames } = errorsForScenarios([
    "places-dwon",
    "toString",
    "trip-changed",
  ]);

  expect(errors).toEqual(MOCK_SCENARIOS["trip-changed"]);
  expect(unknownNames).toEqual(["places-dwon", "toString"]);
});

test("no scenarios fail nothing", () => {
  expect(errorsForScenarios([])).toEqual({ errors: {}, unknownNames: [] });
});
