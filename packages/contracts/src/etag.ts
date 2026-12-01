import { z } from "zod";

// A strong HTTP entity tag, quotes included. A weak one starts with `W/`. We
// also leave out empty tags and characters outside ASCII, which HTTP allows.
const STRONG_ETAG_REGEX = /^"[\x21\x23-\x7e]+"$/;

/**
 * Stands for one version of data that can be edited (ADR 0018). Send it back
 * unchanged, and do not read a meaning from it.
 */
export const etagSchema = z
  .string()
  .regex(STRONG_ETAG_REGEX, "Use a strong entity tag, with its quotes");
