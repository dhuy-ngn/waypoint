import { ApiError } from "@waypoint/contracts/errors/errors";
import { type Trip, tripPageSchema } from "@waypoint/contracts/trip/schema";
import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { MOCK_TRIPS } from "./mock-data";
import { createMockTripRepository } from "./mock-repository";

const setUp = (allTrips?: readonly Trip[]) => {
  const network = createMockNetwork({ latencyMs: 0 });
  return { network, trips: createMockTripRepository(network, allTrips) };
};

// Copies of one trip, which differ only in their IDs and start dates.
const tripStarting = (startDate: string, idEnd: number): Trip => ({
  ...(MOCK_TRIPS[0] as Trip),
  id: `01a22881-0000-7000-8000-${String(idEnd).padStart(12, "0")}`,
  startDate,
  endDate: startDate,
});

const namesIn = (page: { trips: Trip[] }) => page.trips.map(({ name }) => name);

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

test("lists the trips that are not archived, latest start first", async () => {
  const { network, trips } = setUp();
  const page = await trips.listTrips({});

  expect(namesIn(page)).toEqual(["Spring in Japan", "Hanoi and Da Lat"]);
  // Equal, so that `nextCursor` is left out and not set to `undefined`.
  expect(Object.keys(page)).toEqual(["trips"]);
  expect(tripPageSchema.parse(page)).toEqual(page);
  expect(network.getCallCount("trips.listTrips")).toBe(1);
});

test("lists only the archived trips when asked", async () => {
  const page = await setUp().trips.listTrips({ archived: true });

  expect(namesIn(page)).toEqual(["A day in Hong Kong"]);
});

test("gives an empty list, with no cursor, when there are no trips", async () => {
  await expect(setUp([]).trips.listTrips({})).resolves.toStrictEqual({
    trips: [],
  });
});

test("pages through trips in order, including ones on the same date", async () => {
  const later = tripStarting("2027-05-01", 3);
  const first = tripStarting("2027-04-01", 1);
  const second = tripStarting("2027-04-01", 2);
  const { trips } = setUp([second, first, later]);

  const pageOne = await trips.listTrips({ limit: 2 });
  expect(pageOne.trips).toEqual([later, first]);

  const pageTwo = await trips.listTrips({
    limit: 2,
    cursor: pageOne.nextCursor,
  });
  expect(pageTwo).toStrictEqual({ trips: [second] });
});

test("gives no cursor when the last page is full", async () => {
  const page = await setUp().trips.listTrips({ limit: 2 });

  expect(page.nextCursor).toBeUndefined();
});

test("continues after a trip that has since been removed", async () => {
  const all = [3, 2, 1].map((month) =>
    tripStarting(`2027-0${month}-01`, month),
  );
  const { nextCursor } = await setUp(all).trips.listTrips({ limit: 1 });

  const page = await setUp(all.slice(1)).trips.listTrips({
    cursor: nextCursor,
  });
  expect(page.trips).toEqual(all.slice(1));
});

test("returns 20 trips unless a limit is given", async () => {
  const all = Array.from({ length: 21 }, (_, index) =>
    tripStarting("2027-04-01", index),
  );
  const page = await setUp(all).trips.listTrips({});

  expect(page.trips).toHaveLength(20);
  expect(page.nextCursor).toEqual(expect.any(String));
});

test("gives cursors that are safe in a URL", async () => {
  const { nextCursor = "" } = await setUp().trips.listTrips({ limit: 1 });

  expect(nextCursor).not.toBe("");
  expect(encodeURIComponent(nextCursor)).toBe(nextCursor);
});

test("rejects a cursor from the other filter", async () => {
  const { trips } = setUp();
  const { nextCursor } = await trips.listTrips({ limit: 1 });

  await expect(
    trips.listTrips({ archived: true, cursor: nextCursor }),
  ).rejects.toMatchObject({
    code: "INVALID_INPUT",
    message: expect.stringMatching(/^cursor: /),
  });
});

test.each([
  ["a limit of 0", { limit: 0 }],
  ["a limit over 100", { limit: 101 }],
  ["an empty cursor", { cursor: "" }],
  ["a cursor that it did not make", { cursor: "page-2" }],
])("rejects %s as invalid input", async (_, input) => {
  const result = setUp().trips.listTrips(input);

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "INVALID_INPUT",
    status: 400,
  });
});
