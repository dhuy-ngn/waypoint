import { expect, test } from "vitest";
import { errorsFromScenarioCookie } from "./scenario-cookie";
import { MOCK_SCENARIOS } from "./scenarios";

test.each([
  ["no cookie", undefined],
  ["an empty cookie", ""],
  ["an empty list", "[]"],
])("%s chooses no errors, without problems", (_, value) => {
  expect(errorsFromScenarioCookie(value)).toEqual({ errors: {}, problems: [] });
});

test("a list of names chooses their errors, in order", () => {
  const { errors, problems } = errorsFromScenarioCookie(
    '["trip-not-found","trip-changed"]',
  );

  expect(errors).toEqual({
    ...MOCK_SCENARIOS["trip-not-found"],
    ...MOCK_SCENARIOS["trip-changed"],
  });
  expect(problems).toEqual([]);
});

test.each([
  ["not JSON", "places-down", "waypoint-mock-scenarios is not JSON."],
  [
    "one name, not a list",
    '"places-down"',
    "waypoint-mock-scenarios is not a list of names.",
  ],
  [
    "a list with a number",
    '["places-down",1]',
    "waypoint-mock-scenarios is not a list of names.",
  ],
  [
    "an object",
    '{"places-down":true}',
    "waypoint-mock-scenarios is not a list of names.",
  ],
])("a value that is %s chooses no errors", (_, value, problem) => {
  expect(errorsFromScenarioCookie(value)).toEqual({
    errors: {},
    problems: [problem],
  });
});

test("an unknown name is a problem, and the known ones still apply", () => {
  expect(errorsFromScenarioCookie('["nope","places-down"]')).toEqual({
    errors: MOCK_SCENARIOS["places-down"],
    problems: ['"nope" is not a mock scenario.'],
  });
});
