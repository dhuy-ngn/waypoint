import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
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
