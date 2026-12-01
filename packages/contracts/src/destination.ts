import type { Destination } from "./generated/types";
import * as generated from "./generated/zod";
import { ONLY_IF_VALID, trimmed } from "./rules";

// The shape and the limits come from `openapi.yaml`. This adds the rules that
// the file only describes.

function isKnownTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    // Intl throws a RangeError for a time zone that it does not know.
    return false;
  }
}

/**
 * A place that a trip can go to, with its names trimmed first.
 *
 * The generated schema checks the time zone's `Area/City` form, so offsets such
 * as `+09:00` fail there. This also rejects a zone that `Intl` does not know,
 * and `Etc/` zones, which are offsets under other names. The value is kept as
 * given: `Intl` can rename it, for example `Asia/Ho_Chi_Minh` to `Asia/Saigon`.
 */
export const destinationSchema = trimmed(generated.destinationSchema, [
  "name",
  "region",
  "countryName",
]).superRefine(({ timeZone }, context) => {
  if (/^etc\//i.test(timeZone) || !isKnownTimeZone(timeZone)) {
    context.addIssue({
      code: "custom",
      path: ["timeZone"],
      message: "Use a time zone name such as Asia/Tokyo",
    });
  }
}, ONLY_IF_VALID);
export type { Destination };
