import { ApiError } from "@waypoint/contracts/errors/errors";
import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { MOCK_TRIPS } from "./mock-data";
import { createMockTripRepository } from "./mock-repository";

const setUp = () => {
  const network = createMockNetwork({ latencyMs: 0 });
  return { network, trips: createMockTripRepository(network) };
};

test.each(MOCK_TRIPS)("gets $name by its ID", async (trip) => {
  await expect(setUp().trips.getTrip({ id: trip.id })).resolves.toEqual(trip);
});

test("changing a result does not change the mock data", async () => {
  const { network, trips } = setUp();
  const id = "01a22881-ab2b-72c7-bf7e-78d4aef82f9c";
  const first = await trips.getTrip({ id });
  const [destination] = first.destinations;
  if (destination) destination.name = "Changed";

  const second = await trips.getTrip({ id });
  expect(second.destinations[0]?.name).toBe("Hanoi");
  expect(network.getCallCount("trips.getTrip")).toBe(2);
});

test("rejects an ID that no trip has", async () => {
  const result = setUp().trips.getTrip({
    id: "01a22881-0000-7000-8000-000000000000",
  });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "TRIP_NOT_FOUND",
    status: 404,
  });
});

test("rejects an ID that is not a UUID v7 as invalid input", async () => {
  await expect(setUp().trips.getTrip({ id: "trip-1" })).rejects.toMatchObject({
    code: "INVALID_INPUT",
    status: 400,
    message: expect.stringMatching(/^id: /),
  });
});
