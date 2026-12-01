import { z } from "zod";

// Helpers for the rules that `openapi.yaml` describes but cannot express. The
// generated schemas define every shape, and these add the rules on top, without
// declaring a field again (ADR 0023).

/**
 * The schema, checking its input after trimming the text in the named fields,
 * for fields that the file says are "trimmed before its length is checked".
 */
export function trimmed<Shape extends z.core.$ZodShape>(
  schema: z.ZodObject<Shape>,
  keys: readonly (keyof Shape & string)[],
) {
  return z.preprocess((input) => {
    if (typeof input !== "object" || input === null) return input;
    const copy: Record<string, unknown> = { ...input };
    for (const key of keys) {
      const value = copy[key];
      if (typeof value === "string") copy[key] = value.trim();
    }
    return copy;
  }, schema);
}

/**
 * For a rule on a whole object: run it only once each field has passed its own
 * checks, so that it never sees a value that is already reported, such as a
 * date that `Temporal` cannot read.
 */
export const ONLY_IF_VALID = {
  when: (payload: { issues: readonly unknown[] }) =>
    payload.issues.length === 0,
};
