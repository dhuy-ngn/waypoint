import type { MockErrors } from "../mock-network/mock-network";
import { errorsForScenarios } from "./scenarios";

/**
 * The cookie that chooses mock scenarios in local development. Its value is a
 * JSON list of scenario names, such as `["places-down","trip-changed"]`.
 */
export const MOCK_SCENARIOS_COOKIE = "waypoint-mock-scenarios";

const isListOfNames = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

/**
 * The errors that a scenario cookie chooses, and what was wrong with it. A
 * value that is not a JSON list of names chooses no errors.
 */
export function errorsFromScenarioCookie(value: string | undefined): {
  errors: MockErrors;
  problems: string[];
} {
  if (value === undefined || value === "") return { errors: {}, problems: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return { errors: {}, problems: [`${MOCK_SCENARIOS_COOKIE} is not JSON.`] };
  }
  if (!isListOfNames(parsed)) {
    return {
      errors: {},
      problems: [`${MOCK_SCENARIOS_COOKIE} is not a list of names.`],
    };
  }

  const { errors, unknownNames } = errorsForScenarios(parsed);
  return {
    errors,
    problems: unknownNames.map(
      (name) => `${JSON.stringify(name)} is not a mock scenario.`,
    ),
  };
}
