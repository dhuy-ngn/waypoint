// Generates TypeScript types and Zod schemas from openapi.yaml (ADR 0023).
// `generate` in package.json checks the contract and writes the files, which Git
// ignores. Installing and the Turborepo tasks run it (ADR 0024).
import { adapterOas } from "@kubb/adapter-oas";
import { pluginTs } from "@kubb/plugin-ts";
import { pluginZod } from "@kubb/plugin-zod";
import { defineConfig } from "kubb";

export default defineConfig({
  root: ".",
  input: "./openapi.yaml",
  adapter: adapterOas(),
  // One file from each plugin, and no index.ts.
  plugins: [
    pluginTs({
      operations: "export",
      output: { path: "types.ts", barrel: false },
    }),
    pluginZod({ output: { path: "zod.ts", barrel: false } }),
  ],
  output: { path: "./src/generated", clean: true, barrel: false },
});
