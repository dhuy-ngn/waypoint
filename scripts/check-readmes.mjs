// Fails when an app or package has no README (ADR 0004).
//
//   node scripts/check-readmes.mjs
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const missing = ["apps", "packages"]
  .flatMap((group) =>
    readdirSync(join(root, group)).map((name) => `${group}/${name}`),
  )
  .filter((dir) => existsSync(join(root, dir, "package.json")))
  .filter((dir) => !existsSync(join(root, dir, "README.md")));

if (missing.length > 0) {
  console.error(`Missing README.md in:\n  ${missing.join("\n  ")}`);
  process.exitCode = 1;
} else {
  console.log("Every app and package has a README.");
}
