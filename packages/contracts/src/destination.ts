import { z } from "zod";
import type { Destination } from "./generated/types";
import * as generated from "./generated/zod";
import type { Assert, Same } from "./type-checks";

// The shape and the limits come from `openapi.yaml`. This adds the rules that
// the file only describes.

const placeNameSchema = z.string().trim().pipe(generated.placeNameSchema);

function isKnownTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    // Intl throws a RangeError for a time zone that it does not know.
    return false;
  }
}

// The generated schema checks the `Area/City` form, so offsets such as `+09:00`
// fail there. `Etc/` zones are offsets under other names. The value is kept as
// given: `Intl` can rename it, for example `Asia/Ho_Chi_Minh` to `Asia/Saigon`.
// `pipe` keeps this from also reporting a value that the form already rejects.
const timeZoneSchema = generated.destinationSchema.shape.timeZone.pipe(
  z
    .string()
    .refine(
      (value) => !/^etc\//i.test(value) && isKnownTimeZone(value),
      "Use a time zone name such as Asia/Tokyo",
    ),
);

/** A place that a trip can go to. */
export const destinationSchema = generated.destinationSchema.extend({
  name: placeNameSchema,
  region: placeNameSchema.optional(),
  countryName: placeNameSchema.optional(),
  timeZone: timeZoneSchema,
});
export type { Destination };

// The schema gives the type from `openapi.yaml`.
type _DestinationType = Assert<
  Same<z.output<typeof destinationSchema>, Destination>
>;
