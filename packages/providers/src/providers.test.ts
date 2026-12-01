import { afterEach, expect, test } from "vitest";
import { getProviders } from "./providers";

afterEach(() => {
  globalThis.waypointProviders = undefined;
});

test("gives the same providers each time", () => {
  expect(getProviders()).toBe(getProviders());
});

test("keeps the changes made through them", async () => {
  const created = await getProviders().trips.createTrip({
    name: "Kept",
    destinationIds: ["1581130"],
    startDate: "2028-01-01",
    endDate: "2028-01-02",
  });

  await expect(
    getProviders().trips.getTrip({ id: created.id }),
  ).resolves.toEqual(created);
});
