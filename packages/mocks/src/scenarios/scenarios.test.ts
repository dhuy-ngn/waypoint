import { expect, test } from "vitest";
import { createMockNetwork } from "../mock-network/mock-network";
import { createMockPlacesProvider } from "../places/mock-provider";
import { MOCK_SCENARIOS } from "./scenarios";

test("places-down makes a valid search unavailable", async () => {
  const network = createMockNetwork({
    latencyMs: 0,
    errors: MOCK_SCENARIOS["places-down"],
  });
  const result = createMockPlacesProvider(network).searchPlaces({
    query: "Kyoto",
  });

  await expect(result).rejects.toMatchObject({
    code: "UNAVAILABLE",
    status: 503,
  });
});
