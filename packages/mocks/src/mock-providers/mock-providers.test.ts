import { ApiError } from "@waypoint/contracts/errors";
import { LIST_PLACES_ERRORS } from "@waypoint/contracts/places";
import { expect, test } from "vitest";
import { MOCK_SCENARIOS } from "../scenarios/scenarios";
import { createMockProviders } from "./mock-providers";

const newTrip = {
  name: "Kyoto in spring",
  destinationIds: ["1857910"],
  startDate: "2027-04-01",
  endDate: "2027-04-05",
};

test("the places and trips share one network", async () => {
  const { network, places, trips } = createMockProviders({ latencyMs: 0 });

  await places.listPlaces({ query: "Kyoto" });
  await trips.listTrips({});

  expect(network.getCallCount("places.listPlaces")).toBe(1);
  expect(network.getCallCount("trips.listTrips")).toBe(1);
});

test("a new trip looks up its destinations with these places", async () => {
  const { network, trips } = createMockProviders({ latencyMs: 0 });

  const trip = await trips.createTrip(newTrip);

  expect(trip.destinations).toMatchObject([{ id: "1857910", name: "Kyoto" }]);
  expect(network.getCallCount("places.getPlace")).toBe(1);
});

test("keeps its trips while the errors change", async () => {
  let errors = {};
  const { trips } = createMockProviders({ latencyMs: 0, errors: () => errors });
  const { id } = await trips.createTrip(newTrip);

  errors = MOCK_SCENARIOS["trips-down"];
  await expect(trips.getTrip({ id })).rejects.toMatchObject({
    code: "UNAVAILABLE",
  });
  errors = {};
  await expect(trips.getTrip({ id })).resolves.toMatchObject({ id });
});

test("passes the errors to the places as well", async () => {
  const error = new ApiError(LIST_PLACES_ERRORS, { code: "UNAVAILABLE" });
  const { places } = createMockProviders({
    latencyMs: 0,
    errors: { "places.listPlaces": error },
  });

  await expect(places.listPlaces({ query: "Kyoto" })).rejects.toBe(error);
});
