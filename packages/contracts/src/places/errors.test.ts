import { expectTypeOf, test } from "vitest";
import type { StatusesFrom } from "../errors/errors";
import type { GetPlaceResponses, ListPlacesResponses } from "../openapi/types";
import type { GET_PLACE_ERRORS, LIST_PLACES_ERRORS } from "./errors";

// Checked by `check-types`, not when the tests run. TypeScript allows an extra
// code that comes from a spread, so compare the codes both ways.
test("each operation has the codes from openapi.yaml, and no others", () => {
  expectTypeOf<keyof typeof LIST_PLACES_ERRORS>().toEqualTypeOf<
    keyof StatusesFrom<ListPlacesResponses>
  >();
  expectTypeOf<keyof typeof GET_PLACE_ERRORS>().toEqualTypeOf<
    keyof StatusesFrom<GetPlaceResponses>
  >();
});
