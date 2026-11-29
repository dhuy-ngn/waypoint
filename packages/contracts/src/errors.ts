import { z } from "zod";

export const errorCodeSchema = z.enum([
  /** The input does not match its schema, or breaks a rule. */
  "INVALID_INPUT",
  "NOT_FOUND",
  /** The change clashes with the stored data, for example by losing some. */
  "CONFLICT",
  /** A temporary failure. Trying again may work. */
  "UNAVAILABLE",
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/**
 * The base for API errors. Each API narrows `Code` to the codes it can reject
 * with, and its mock and real versions both keep to that list.
 */
export class ContractError<Code extends ErrorCode = ErrorCode> extends Error {
  override readonly name = "ContractError";
  readonly code: Code;

  constructor(code: Code, message: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
  }
}
