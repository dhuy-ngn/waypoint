import { sharedConfig } from "@waypoint/vitest-config/shared";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    ...sharedConfig.test,
    projects: ["apps/*/vitest.config.ts", "packages/*/vitest.config.ts"],
  },
});
