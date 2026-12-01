import { ApiError, COMMON_ERRORS } from "@waypoint/contracts/errors";
import { tripPageSchema } from "@waypoint/contracts/generated/zod";
import {
  GET_PLACE_ERRORS,
  type PlacesProvider,
} from "@waypoint/contracts/places";
import {
  type Trip,
  type TripInput,
  tripSchema,
} from "@waypoint/contracts/trip";
import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
import { MOCK_TRIPS } from "./mock-data";
import { createMockTripRepository } from "./mock-repository";

const setUp = (startingTrips?: readonly Trip[]) => {
  const network = createMockNetwork({ latencyMs: 0 });
  const places = createMockPlacesProvider(network);
  return {
    network,
    trips: createMockTripRepository(network, places, startingTrips),
  };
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

  expect(namesIn(page)).toEqual([
    "Kyoto and Hong Kong",
    "Spring in Japan",
    "Hanoi and Da Lat",
    "A day in Da Lat",
    "New Year in Saigon and Da Lat",
  ]);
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
  const page = await setUp().trips.listTrips({ limit: 5 });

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

const HANOI = "1581130";
const KYOTO = "1857910";
// The right form for a place ID, but no mock place has it.
const NOWHERE = "999999999";

const newTrip: TripInput = {
  name: "  Autumn in Japan ",
  destinationIds: [KYOTO, HANOI, KYOTO],
  startDate: "2027-10-01",
  endDate: "2027-10-08",
};

test("creates a trip with its own ID and etag, not archived", async () => {
  const { network, trips } = setUp([]);
  const trip = await trips.createTrip(newTrip);

  expect(tripSchema.parse(trip)).toEqual(trip);
  expect(trip).toMatchObject({
    name: "Autumn in Japan",
    startDate: "2027-10-01",
    endDate: "2027-10-08",
    archived: false,
    etag: '"1"',
  });
  // In the order given, repeats included, with each place looked up once.
  expect(trip.destinations.map(({ name }) => name)).toEqual([
    "Kyoto",
    "Hanoi",
    "Kyoto",
  ]);
  expect(network.getCallCount("places.getPlace")).toBe(2);
  expect(network.getCallCount("trips.createTrip")).toBe(1);
});

test("a new trip can be got and listed", async () => {
  const { trips } = setUp();
  const trip = await trips.createTrip(newTrip);

  await expect(trips.getTrip({ id: trip.id })).resolves.toEqual(trip);
  // It starts after the sample trips, so it comes first.
  const page = await trips.listTrips({});
  expect(page.trips[0]).toEqual(trip);
  expect(page.trips).toHaveLength(6);
});

test("creating the same trip again makes another one", async () => {
  const { trips } = setUp([]);
  const first = await trips.createTrip(newTrip);
  const second = await trips.createTrip(newTrip);

  expect(second.id).not.toBe(first.id);
  expect((await trips.listTrips({})).trips).toHaveLength(2);
});

test("a new trip changes no other repository or sample data", async () => {
  const before = structuredClone(MOCK_TRIPS);
  const given: Trip[] = [];
  const one = setUp();

  await one.trips.createTrip(newTrip);
  await setUp(given).trips.createTrip(newTrip);

  expect(MOCK_TRIPS).toEqual(before);
  expect(given).toEqual([]);
  expect((await setUp().trips.listTrips({})).trips).toHaveLength(5);
});

test("changing a new trip does not change the saved one", async () => {
  const { trips } = setUp([]);
  const trip = await trips.createTrip(newTrip);
  const [first, , repeat] = trip.destinations;
  if (first) first.name = "Changed";

  // Each repeat is a copy of its own.
  expect(repeat?.name).toBe("Kyoto");
  const saved = await trips.getTrip({ id: trip.id });
  expect(saved.destinations[0]?.name).toBe("Kyoto");
});

test("ignores fields that the server sets", async () => {
  const id = "01a22881-0000-7000-8000-000000000000";
  const input = { ...newTrip, id, archived: true, etag: '"9"' };
  const trip = await setUp([]).trips.createTrip(input);

  expect(trip.id).not.toBe(id);
  expect(trip).toMatchObject({ archived: false, etag: '"1"' });
});

test("a trip in the past can be created", async () => {
  const input = { ...newTrip, startDate: "2001-01-01", endDate: "2001-01-02" };

  await expect(setUp([]).trips.createTrip(input)).resolves.toMatchObject({
    startDate: "2001-01-01",
  });
});

test.each([
  ["a name of only spaces", { name: "  " }],
  ["no destinations", { destinationIds: [] }],
  ["an end date before the start date", { endDate: "2027-09-30" }],
  ["a date that does not exist", { startDate: "2027-02-29" }],
])("rejects %s before looking up any place", async (_, change) => {
  const { network, trips } = setUp([]);

  await expect(
    trips.createTrip({ ...newTrip, ...change }),
  ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 400 });
  expect(network.getCallCount("places.getPlace")).toBe(0);
});

test("saves nothing if no place has a destination ID", async () => {
  const { trips } = setUp([]);
  const result = trips.createTrip({
    ...newTrip,
    destinationIds: [KYOTO, NOWHERE],
  });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "DESTINATION_NOT_FOUND",
    status: 422,
  });
  await expect(trips.listTrips({})).resolves.toStrictEqual({ trips: [] });
});

// A repository whose lookups fail with the error given for the place's ID.
const setUpWithFailingPlaces = (
  failures: Record<string, { error: unknown; delayMs?: number }>,
) => {
  const places: PlacesProvider = {
    listPlaces: async () => [],
    getPlace: ({ id }) =>
      new Promise((_, reject) =>
        setTimeout(() => reject(failures[id]?.error), failures[id]?.delayMs),
      ),
  };
  return createMockTripRepository(
    createMockNetwork({ latencyMs: 0 }),
    places,
    [],
  );
};

const unavailable = new ApiError(GET_PLACE_ERRORS, { code: "UNAVAILABLE" });
const notFound = new ApiError(GET_PLACE_ERRORS, { code: "PLACE_NOT_FOUND" });

test.each([
  ["is unavailable", unavailable, "UNAVAILABLE", 503],
  [
    "has an internal error",
    new ApiError(COMMON_ERRORS, { code: "INTERNAL_ERROR" }),
    "INTERNAL_ERROR",
    500,
  ],
  ["throws something else", new Error("broken"), "INTERNAL_ERROR", 500],
  [
    "calls the input invalid",
    new ApiError(COMMON_ERRORS, { code: "INVALID_INPUT" }),
    "INTERNAL_ERROR",
    500,
  ],
])("if the places provider %s, says so", async (_, error, code, status) => {
  const trips = setUpWithFailingPlaces({ [KYOTO]: { error } });

  await expect(
    trips.createTrip({ ...newTrip, destinationIds: [KYOTO] }),
  ).rejects.toMatchObject({ code, status, cause: error });
});

test("the first destination that fails decides the error, however slow", async () => {
  const trips = setUpWithFailingPlaces({
    [KYOTO]: { error: notFound, delayMs: 20 },
    [HANOI]: { error: unavailable, delayMs: 0 },
  });

  await expect(
    trips.createTrip({ ...newTrip, destinationIds: [KYOTO, HANOI] }),
  ).rejects.toMatchObject({ code: "DESTINATION_NOT_FOUND" });
});

// A sample trip that is not archived, and one that is.
const HANOI_TRIP = "01a22881-ab2b-72c7-bf7e-78d4aef82f9c";
const HONG_KONG_TRIP = MOCK_TRIPS.find(({ archived }) => archived)?.id ?? "";

const edit: TripInput = {
  name: " Hanoi only ",
  destinationIds: [HANOI],
  startDate: "2027-03-02",
  endDate: "2027-03-03",
};

test("an update replaces the details, and gives a new etag", async () => {
  const { network, trips } = setUp();
  const updated = await trips.updateTrip({
    ...edit,
    id: HANOI_TRIP,
    etag: '"1"',
  });

  expect(tripSchema.parse(updated)).toEqual(updated);
  expect(updated).toMatchObject({
    id: HANOI_TRIP,
    name: "Hanoi only",
    startDate: "2027-03-02",
    endDate: "2027-03-03",
    archived: false,
    etag: '"2"',
  });
  expect(updated.destinations.map(({ name }) => name)).toEqual(["Hanoi"]);
  expect(network.getCallCount("places.getPlace")).toBe(1);
  await expect(trips.getTrip({ id: HANOI_TRIP })).resolves.toEqual(updated);
});

test("an update keeps an archived trip archived", async () => {
  const { trips } = setUp();
  const updated = await trips.updateTrip({
    ...edit,
    id: HONG_KONG_TRIP,
    etag: '"1"',
  });

  expect(updated.archived).toBe(true);
});

test("an outdated update saves nothing, and looks up no place", async () => {
  const { network, trips } = setUp();
  const before = await trips.getTrip({ id: HANOI_TRIP });
  const result = trips.updateTrip({ ...edit, id: HANOI_TRIP, etag: '"0"' });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "TRIP_CHANGED",
    status: 412,
  });
  expect(network.getCallCount("places.getPlace")).toBe(0);
  await expect(trips.getTrip({ id: HANOI_TRIP })).resolves.toEqual(before);
});

test("of two updates from the same version, only the first is saved", async () => {
  const { trips } = setUp();
  const change = { id: HANOI_TRIP, etag: '"1"' };
  const [first, second] = await Promise.allSettled([
    trips.updateTrip({ ...edit, ...change, name: "First" }),
    trips.updateTrip({ ...edit, ...change, name: "Second" }),
  ]);

  expect(first).toMatchObject({ status: "fulfilled" });
  expect(second).toMatchObject({
    status: "rejected",
    reason: { code: "TRIP_CHANGED" },
  });
  const saved = await trips.getTrip({ id: HANOI_TRIP });
  expect(saved).toMatchObject({ name: "First", etag: '"2"' });
});

test("an update fails if the trip is deleted during its lookups", async () => {
  const { trips } = setUp();
  const change = { id: HANOI_TRIP, etag: '"1"' };
  const [update] = await Promise.allSettled([
    trips.updateTrip({ ...edit, ...change }),
    trips.deleteTrip(change),
  ]);

  expect(update).toMatchObject({
    status: "rejected",
    reason: { code: "TRIP_NOT_FOUND" },
  });
});

test.each([
  [
    "a trip that does not exist",
    { id: "01a22881-0000-7000-8000-000000000000", etag: '"1"' },
    { code: "TRIP_NOT_FOUND", status: 404 },
  ],
  [
    "an unknown destination",
    { id: HANOI_TRIP, etag: '"1"', destinationIds: [NOWHERE] },
    { code: "DESTINATION_NOT_FOUND", status: 422 },
  ],
  [
    "an end date before the start date",
    { id: HANOI_TRIP, etag: '"1"', endDate: "2027-03-01" },
    { code: "INVALID_INPUT", status: 400 },
  ],
])("an update of %s saves nothing", async (_, change, error) => {
  const { trips } = setUp();
  const before = await trips.getTrip({ id: HANOI_TRIP });

  await expect(trips.updateTrip({ ...edit, ...change })).rejects.toMatchObject(
    error,
  );
  await expect(trips.getTrip({ id: HANOI_TRIP })).resolves.toEqual(before);
});

test("archiving moves a trip to the archived list, with a new etag", async () => {
  const { trips } = setUp();
  const archived = await trips.archiveTrip({ id: HANOI_TRIP, etag: '"1"' });

  expect(archived).toMatchObject({ archived: true, etag: '"2"' });
  const page = await trips.listTrips({ archived: true });
  expect(page.trips.map(({ id }) => id)).toContain(HANOI_TRIP);
});

test("archiving an archived trip changes nothing, and keeps its etag", async () => {
  const { trips } = setUp();
  const before = await trips.getTrip({ id: HONG_KONG_TRIP });

  await expect(
    trips.archiveTrip({ id: HONG_KONG_TRIP, etag: '"1"' }),
  ).resolves.toEqual(before);
});

test("restoring an archived trip brings it back, with a new etag", async () => {
  const { trips } = setUp();
  const restored = await trips.restoreTrip({
    id: HONG_KONG_TRIP,
    etag: '"1"',
  });

  expect(restored).toMatchObject({ archived: false, etag: '"2"' });
  expect((await trips.listTrips({ archived: true })).trips).toEqual([]);
});

test("restoring a trip that is not archived changes nothing", async () => {
  const { trips } = setUp();
  const before = await trips.getTrip({ id: HANOI_TRIP });

  await expect(
    trips.restoreTrip({ id: HANOI_TRIP, etag: '"1"' }),
  ).resolves.toEqual(before);
});

test("deleting a trip removes it for good", async () => {
  const { trips } = setUp();

  await expect(
    trips.deleteTrip({ id: HONG_KONG_TRIP, etag: '"1"' }),
  ).resolves.toBeUndefined();
  await expect(trips.getTrip({ id: HONG_KONG_TRIP })).rejects.toMatchObject({
    code: "TRIP_NOT_FOUND",
  });
  await expect(
    trips.deleteTrip({ id: HONG_KONG_TRIP, etag: '"1"' }),
  ).rejects.toMatchObject({ code: "TRIP_NOT_FOUND", status: 404 });
});

test("changes do not change the sample trips or another repository", async () => {
  const before = structuredClone(MOCK_TRIPS);
  const { trips } = setUp();

  await trips.updateTrip({ ...edit, id: HANOI_TRIP, etag: '"1"' });
  await trips.archiveTrip({ id: HANOI_TRIP, etag: '"2"' });
  await trips.deleteTrip({ id: HONG_KONG_TRIP, etag: '"1"' });

  expect(MOCK_TRIPS).toEqual(before);
  await expect(
    setUp().trips.getTrip({ id: HONG_KONG_TRIP }),
  ).resolves.toMatchObject({ archived: true });
});

test("changing a returned trip does not change the saved one", async () => {
  const { trips } = setUp();
  const archived = await trips.archiveTrip({ id: HANOI_TRIP, etag: '"1"' });
  archived.name = "Changed";

  const saved = await trips.getTrip({ id: HANOI_TRIP });
  expect(saved.name).toBe("Hanoi and Da Lat");
});

test.each(["archiveTrip", "restoreTrip", "deleteTrip"] as const)(
  "%s checks the trip and its version",
  async (method) => {
    const { trips } = setUp();
    const unknown = "01a22881-0000-7000-8000-000000000000";

    await expect(
      trips[method]({ id: HANOI_TRIP, etag: '"0"' }),
    ).rejects.toMatchObject({ code: "TRIP_CHANGED", status: 412 });
    await expect(
      trips[method]({ id: unknown, etag: '"1"' }),
    ).rejects.toMatchObject({ code: "TRIP_NOT_FOUND", status: 404 });
    await expect(
      trips[method]({ id: "trip-1", etag: '"1"' }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 400 });
    // Nothing changed.
    await expect(trips.getTrip({ id: HANOI_TRIP })).resolves.toMatchObject({
      archived: false,
      etag: '"1"',
    });
  },
);
