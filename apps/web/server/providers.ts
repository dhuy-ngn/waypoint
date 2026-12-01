import {
  createMockProviders,
  type MockProviders,
} from "@waypoint/mocks/mock-providers/mock-providers";
import {
  errorsFromScenarioCookie,
  MOCK_SCENARIOS_COOKIE,
} from "@waypoint/mocks/scenarios/scenario-cookie";
import { cookies } from "next/headers";

declare global {
  // Kept across reloads in development, so new trips are not lost.
  var waypointProviders: MockProviders | undefined;
}

// Read at the start of each mock call, so the scenarios can change per browser
// without a restart (ADR 0025).
async function errorsFromCookie() {
  const value = (await cookies()).get(MOCK_SCENARIOS_COOKIE)?.value;
  const { errors, problems } = errorsFromScenarioCookie(value);
  for (const problem of problems) console.warn(`Mock scenarios: ${problem}`);
  return errors;
}

/**
 * The providers that pages and actions use, on the server. Only mocks exist so
 * far. Scenarios apply only in local development (`next dev`).
 */
export function getProviders(): MockProviders {
  globalThis.waypointProviders ??= createMockProviders(
    process.env.NODE_ENV === "development" ? { errors: errorsFromCookie } : {},
  );
  return globalThis.waypointProviders;
}
