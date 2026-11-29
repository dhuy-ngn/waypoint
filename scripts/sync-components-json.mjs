// packages/shadcn-ui/components.json is the single source of truth for shadcn config.
// The shadcn CLI can't extend another file, so every other copy is generated.
//
//   node scripts/sync-components-json.mjs          write the copies
//   node scripts/sync-components-json.mjs --check  fail if a copy is out of date
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

const root = resolve(import.meta.dirname, "..");
const sourceDir = join(root, "packages/shadcn-ui");
const source = readJson(join(sourceDir, "components.json"));
const cssFile = resolve(sourceDir, source.tailwind.css);
const check = process.argv.includes("--check");

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

// Every workspace that already has a components.json, except the source.
const targets = ["apps", "packages"]
  .flatMap((group) =>
    readdirSync(join(root, group)).map((name) => join(root, group, name)),
  )
  .filter((dir) => dir !== sourceDir)
  .map((dir) => join(dir, "components.json"))
  .filter((file) => existsSync(file));

const stale = targets.filter((file) => {
  const expected = {
    ...source,
    tailwind: { ...source.tailwind, css: relative(dirname(file), cssFile) },
  };
  // Compare parsed values, so formatting differences don't count as drift.
  if (isDeepStrictEqual(readJson(file), expected)) return false;
  if (!check) writeFileSync(file, `${JSON.stringify(expected, null, 2)}\n`);
  return true;
});

const names = stale.map((file) => `  ${relative(root, file)}`).join("\n");

if (stale.length === 0) {
  console.log(`All ${targets.length} components.json copies are in sync.`);
} else if (check) {
  console.error(
    `Out of sync with packages/shadcn-ui/components.json:\n${names}`,
  );
  console.error("Run: pnpm shadcn-ui:sync");
  process.exitCode = 1;
} else {
  console.log(`Updated:\n${names}`);
}
