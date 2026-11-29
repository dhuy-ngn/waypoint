import { z } from "zod";

export const errorCodeSchema = z.enum([
  /** The input does not match its schema, or breaks a rule. */
  "INVALID_INPUT",
  "NOT_FOUND",
  /** The change clashes with the stored data, for example by losing some. */
  "CONFLICT",
  /** A temporary failure. Trying again may work. */
  "UNAVAILABLE",
  /** An unexpected fault in the server. Do not put its details in the message. */
  "INTERNAL_ERROR",
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/**
 * An error that a contract says an API may reject with. Each API narrows `Code`
 * to its own codes, and its mock and real versions both keep to that list.
 */
export class ApiError<Code extends ErrorCode = ErrorCode> extends Error {
  override readonly name = "ApiError";
  readonly code: Code;

  constructor(code: Code, message: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
  }
}
