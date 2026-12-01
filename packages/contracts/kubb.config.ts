// Generates TypeScript types and Zod schemas from openapi.yaml (ADR 0023).
// `generate` in package.json writes the files, and `check-types` fails if the
// committed ones are out of date.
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
    pluginZod({ output: { path: "schema.ts", barrel: false } }),
  ],
  output: { path: "./src/openapi", clean: true, barrel: false },
});
