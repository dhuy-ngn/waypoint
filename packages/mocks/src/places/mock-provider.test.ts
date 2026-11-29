import { ApiError } from "@waypoint/contracts/errors/errors";
import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "./mock-provider";

const setUp = () => {
  const network = createMockNetwork({ latencyMs: 0 });
  return { network, provider: createMockPlacesProvider(network) };
};

const namesFor = async (query: string, limit?: number) => {
  const places = await setUp().provider.listPlaces({ query, limit });
  return places.map(({ name }) => name);
};

test.each([
  ["Kyo", ["Kyoto"]],
  ["hAnOi", ["Hanoi"]],
  ["Đà Lạt", ["Da Lat"]],
  ["Ðà", ["Da Lat"]],
  ["  ho  ", ["Ho Chi Minh City", "Hong Kong"]],
  // Only the start of a name matches.
  ["noi", []],
  ["Atlantis", []],
])("searching for %j finds %j", async (query, names) => {
  await expect(namesFor(query)).resolves.toEqual(names);
});

test("returns no more places than the limit", async () => {
  await expect(namesFor("ho", 1)).resolves.toEqual(["Ho Chi Minh City"]);
});

test("says which Mars it found", async () => {
  const [mars] = await setUp().provider.listPlaces({ query: "Mars" });
  expect(mars).toMatchObject({
    region: "Pennsylvania",
    countryName: "United States",
  });
});

test("changing a result does not change the mock data", async () => {
  const { provider } = setUp();
  const [first] = await provider.listPlaces({ query: "Kyoto" });
  if (first) first.coordinates.latitude = 0;

  const [second] = await provider.listPlaces({ query: "Kyoto" });
  expect(second?.coordinates.latitude).toBe(35.02107);
});

test("rejects invalid input, saying which field is wrong", async () => {
  const result = setUp().provider.listPlaces({ query: "D", limit: 0 });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "INVALID_INPUT",
    status: 400,
    message: expect.stringMatching(/^query: .+; limit: .+/),
  });
});

test("counts each search", async () => {
  const { network, provider } = setUp();
  await provider.listPlaces({ query: "Kyoto" });
  expect(network.getCallCount("places.listPlaces")).toBe(1);
});

test("finds a place by its ID, as a copy", async () => {
  const { network, provider } = setUp();
  const first = await provider.getPlace({ id: "1857910" });
  expect(first.name).toBe("Kyoto");
  first.coordinates.latitude = 0;

  const second = await provider.getPlace({ id: "1857910" });
  expect(second.coordinates.latitude).toBe(35.02107);
  expect(network.getCallCount("places.getPlace")).toBe(2);
});

test("rejects an ID that no place has", async () => {
  const result = setUp().provider.getPlace({ id: "1" });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "PLACE_NOT_FOUND",
    status: 404,
  });
});

test("rejects a lookup with an empty ID as invalid input", async () => {
  await expect(setUp().provider.getPlace({ id: "" })).rejects.toMatchObject({
    code: "INVALID_INPUT",
    message: expect.stringMatching(/^id: /),
  });
});
