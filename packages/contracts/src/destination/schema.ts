import { z } from "zod";
import * as openapi from "../openapi/schema";
import { timeZoneSchema } from "../time-zone/schema";

// The shape and the limits come from `openapi.yaml`. This adds the rules that
// the file only describes.

const placeNameSchema = z.string().trim().pipe(openapi.placeNameSchema);

/** A place that a trip can go to. */
export const destinationSchema = openapi.destinationSchema.extend({
  name: placeNameSchema,
  region: placeNameSchema.optional(),
  countryName: placeNameSchema.optional(),
  timeZone: openapi.destinationSchema.shape.timeZone.pipe(timeZoneSchema),
});
export type { Destination } from "../openapi/types";
