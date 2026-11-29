import { ApiError } from "@waypoint/contracts/errors/errors";
import { SEARCH_PLACES_ERRORS } from "@waypoint/contracts/places/errors";
import type { PlacesProvider } from "@waypoint/contracts/places/provider";
import { searchPlacesInputSchema } from "@waypoint/contracts/places/schema";
import { MOCK_DESTINATIONS } from "../destinations/mock-data";
import type { MockNetwork } from "../mock-network/mock-network";

const DIACRITIC_REGEX = /\p{Diacritic}/gu;
// `đ`, and the `ð` that looks like it, do not split into `d` and a mark.
const D_VARIANT_REGEX = /[đð]/g;

// So that "Đà Lạt" finds "Da Lat".
const toSearchText = (text: string) =>
  text
    .normalize("NFD")
    .replace(DIACRITIC_REGEX, "")
    .toLowerCase()
    .replace(D_VARIANT_REGEX, "d");

/** Searches the mock destinations by the start of their names. */
export function createMockPlacesProvider(network: MockNetwork): PlacesProvider {
  return {
    searchPlaces: (input) =>
      network.call("places.searchPlaces", () => {
        const parsed = searchPlacesInputSchema.safeParse(input);

        if (!parsed.success) {
          throw new ApiError(SEARCH_PLACES_ERRORS, {
            code: "INVALID_INPUT",
            message: parsed.error.issues
              .map(({ path, message }) => `${path.join(".")}: ${message}`)
              .join("; "),
            cause: parsed.error,
          });
        }

        const { query, limit } = parsed.data;
        const start = toSearchText(query);
        const matches = MOCK_DESTINATIONS.filter(({ name }) =>
          toSearchText(name).startsWith(start),
        );
        // A copy, so that a caller cannot change the mock data.
        return structuredClone(matches.slice(0, limit));
      }),
  };
}
