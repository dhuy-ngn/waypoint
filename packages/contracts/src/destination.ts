import { z } from "zod";
import type { Destination } from "./generated/types";
import * as generated from "./generated/zod";
import { timeZoneSchema } from "./time-zone";
import type { Assert, Same } from "./type-checks";

// The shape and the limits come from `openapi.yaml`. This adds the rules that
// the file only describes.

const placeNameSchema = z.string().trim().pipe(generated.placeNameSchema);

/** A place that a trip can go to. */
export const destinationSchema = generated.destinationSchema.extend({
  name: placeNameSchema,
  region: placeNameSchema.optional(),
  countryName: placeNameSchema.optional(),
  timeZone: generated.destinationSchema.shape.timeZone.pipe(timeZoneSchema),
});
export type { Destination };

// The schema gives the type from `openapi.yaml`.
type _DestinationType = Assert<
  Same<z.output<typeof destinationSchema>, Destination>
>;
