import { z } from "zod";

// `Area/City`, with more parts for names such as `America/Argentina/Salta`.
const TIME_ZONE_NAME_REGEX = /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)+$/;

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
 * An IANA time zone, such as `Asia/Tokyo`. Offsets such as `+09:00` are not
 * accepted, and neither are `Etc/` zones, which are offsets under other names.
 * The value is kept as given: `Intl` can rename it, for example
 * `Asia/Ho_Chi_Minh` to `Asia/Saigon`.
 */
export const timeZoneSchema = z
  .string()
  .refine(
    (value) =>
      TIME_ZONE_NAME_REGEX.test(value) &&
      !/^etc\//i.test(value) &&
      isKnownTimeZone(value),
    "Use a time zone name such as Asia/Tokyo",
  );
