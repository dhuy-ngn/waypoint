// Testing Library removes what a test rendered only when Vitest globals are on,
// and the shared Vitest configs turn them off. A package that renders React in
// its tests lists this file in `setupFiles`.
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});
