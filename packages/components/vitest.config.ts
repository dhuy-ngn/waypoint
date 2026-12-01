import { uiConfig } from "@waypoint/vitest-config/ui";
import { defineProject, mergeConfig } from "vitest/config";

export default mergeConfig(
  uiConfig,
  defineProject({
    test: { setupFiles: ["@waypoint/test-utils/react-setup"] },
  }),
);
