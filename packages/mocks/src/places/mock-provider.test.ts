import { ApiError } from "@waypoint/contracts/errors/errors";
import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "./mock-provider";

const setUp = () => {
  const network = createMockNetwork({ latencyMs: 0 });
  return { network, provider: createMockPlacesProvider(network) };
};

const namesFor = async (query: string, limit?: number) => {
  const places = await setUp().provider.searchPlaces({ query, limit });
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
  const [mars] = await setUp().provider.searchPlaces({ query: "Mars" });
  expect(mars).toMatchObject({
    region: "Pennsylvania",
    countryName: "United States",
  });
});

test("changing a result does not change the mock data", async () => {
  const { provider } = setUp();
  const [first] = await provider.searchPlaces({ query: "Kyoto" });
  if (first) first.coordinates.latitude = 0;

  const [second] = await provider.searchPlaces({ query: "Kyoto" });
  expect(second?.coordinates.latitude).toBe(35.02107);
});

test("rejects invalid input, saying which field is wrong", async () => {
  const result = setUp().provider.searchPlaces({ query: "D", limit: 0 });

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    code: "INVALID_INPUT",
    status: 400,
    message: expect.stringMatching(/^query: .+; limit: .+/),
  });
});

test("counts each search", async () => {
  const { network, provider } = setUp();
  await provider.searchPlaces({ query: "Kyoto" });
  expect(network.getCallCount("places.searchPlaces")).toBe(1);
});
