import type { Same } from "./type-checks";

/** The codes that one API can reject with, and each one's HTTP status. */
export type ErrorStatuses = Readonly<Record<string, number>>;

/**
 * An operation's codes and statuses, from the type of its responses in
 * `generated/types.ts`. Only an error response has a `code`.
 */
export type StatusesFrom<Responses> = {
  [Status in keyof Responses as Status extends `2${string}`
    ? never
    : Responses[Status] extends { code: infer Code extends string }
      ? Code
      : never]: Status extends `${infer Value extends number}` ? Value : never;
};

/**
 * `true` when a hand-written list has exactly the codes that an operation's
 * responses have. `satisfies` alone allows an extra code that comes from a
 * spread.
 */
export type CodesMatch<Errors, Responses> = Same<
  keyof Errors,
  keyof StatusesFrom<Responses>
>;

/**
 * The errors that every API can reject with. An API spreads these into its own
 * definition, beside any codes that only it needs (ADR 0018).
 */
export const COMMON_ERRORS = {
  /** The input does not match its schema, or breaks a rule. */
  INVALID_INPUT: 400,
  /** A temporary failure. Trying again may work. */
  UNAVAILABLE: 503,
  /** An unexpected fault in the server. Do not put its details in the message. */
  INTERNAL_ERROR: 500,
} as const satisfies ErrorStatuses;

type ApiErrorDetails<Code extends string> = ErrorOptions & {
  code: Code;
  /** Help for developers. Apps must not show or read it. Defaults to the code. */
  message?: string;
};

/**
 * An error that a contract says an API may reject with. The API's definition
 * limits which codes it can have, and its mock and real versions both use it.
 */
export class ApiError<Code extends string = string> extends Error {
  override readonly name = "ApiError";
  readonly code: Code;
  readonly status: number;

  constructor(
    statuses: Readonly<Record<Code, number>>,
    // `NoInfer`, so that only the definition decides which codes are allowed.
    details: ApiErrorDetails<NoInfer<Code>>,
  ) {
    super(details.message ?? details.code, details);
    this.code = details.code;
    this.status = statuses[details.code];
  }
}
