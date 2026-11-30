import { ApiError } from "@waypoint/contracts/errors/errors";

type Issue = { path: PropertyKey[]; message: string };

/**
 * The parsed input, or an `INVALID_INPUT` error from the API's definition. It
 * takes the result of `safeParse`, so that this package does not need `zod`.
 */
export function inputFrom<Data>(
  errors: Readonly<Record<"INVALID_INPUT", number>>,
  result:
    | { success: true; data: Data }
    | { success: false; error: Error & { issues: Issue[] } },
): Data {
  if (result.success) return result.data;

  throw new ApiError(errors, {
    code: "INVALID_INPUT",
    message: result.error.issues
      .map(({ path, message }) => `${path.map(String).join(".")}: ${message}`)
      .join("; "),
    cause: result.error,
  });
}
