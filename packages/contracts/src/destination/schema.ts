import { z } from "zod";
import { opaqueIdSchema } from "../id/schema";
import { timeZoneSchema } from "../time-zone/schema";

// In degrees. Each is the limit on both sides of zero.
const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;

/** For the names of places, and of their regions and countries. */
const MAX_PLACE_NAME_LENGTH = 200;

// Two uppercase letters, as in ISO 3166-1 alpha-2.
const COUNTRY_CODE_REGEX = /^[A-Z]{2}$/;

const placeNameSchema = z.string().trim().min(1).max(MAX_PLACE_NAME_LENGTH);

/** A place's ID from the places service, as text (ADR 0017). */
export const placeIdSchema = opaqueIdSchema;

export const coordinatesSchema = z.object({
  latitude: z.number().min(-MAX_LATITUDE).max(MAX_LATITUDE),
  longitude: z.number().min(-MAX_LONGITUDE).max(MAX_LONGITUDE),
});

/** A place that a trip can go to. */
export const destinationSchema = z.object({
  id: placeIdSchema,
  name: placeNameSchema,
  /** Such as a state or province. It tells places with the same name apart. */
  region: placeNameSchema.optional(),
  /** ISO 3166-1 alpha-2. Only the format is checked. */
  countryCode: z
    .string()
    .regex(COUNTRY_CODE_REGEX, "Use a two-letter country code"),
  countryName: placeNameSchema.optional(),
  coordinates: coordinatesSchema,
  timeZone: timeZoneSchema,
});
export type Destination = z.infer<typeof destinationSchema>;
