// Adds every shadcn component and replaces the existing ones with the latest
// version (ADR 0014). Changes are left uncommitted for review.
//
//   node scripts/update-shadcn-ui.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const uiDir = join(root, "packages/shadcn-ui");

// Where the CLI can write. Uncommitted work here could be overwritten.
const generatedPaths = [
  "packages/shadcn-ui",
  "packages/components",
  "packages/hooks",
  "packages/utils",
  "pnpm-lock.yaml",
];

function run(command, args, cwd = root) {
  console.log(`\n> ${command} ${args.join(" ")}`);
  execFileSync(command, args, { cwd, stdio: "inherit" });
}

function git(...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

const dirty = git("status", "--porcelain", "--", ...generatedPaths);
if (dirty) {
  console.error(`Commit or stash these changes first:\n${dirty}`);
  process.exit(1);
}

run(
  "pnpm",
  ["dlx", "shadcn@latest", "add", "--all", "--overwrite", "--yes"],
  uiDir,
);

// The CLI imports `cn` from the "cn" package. Here it comes from
// @waypoint/utils, whose cn.ts is the one file that keeps the original import.
const written = git(
  "ls-files",
  "-z",
  "--modified",
  "--others",
  "--exclude-standard",
  "--",
  ...generatedPaths,
)
  .split("\0")
  .filter(
    (file) => /\.tsx?$/.test(file) && file !== "packages/utils/src/cn.ts",
  );

for (const file of new Set(written)) {
  const path = join(root, file);
  const source = readFileSync(path, "utf8");
  const fixed = source.replace(
    /(\bfrom\s+)(["'])cn\2/g,
    "$1$2@waypoint/utils/cn$2",
  );
  if (fixed !== source) writeFileSync(path, fixed);
}

const manifestPath = join(uiDir, "package.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
// The CLI lists every dependency here. These two are used only through
// @waypoint/utils, which declares them itself.
delete manifest.dependencies.cn;
delete manifest.dependencies.shiki;
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

run("pnpm", ["install", "--no-frozen-lockfile"]);
for (const script of [
  "shadcn-ui:check",
  "lint",
  "check-types",
  "test",
  "build",
]) {
  run("pnpm", [script]);
}

console.log("\nDone. Review the diff, check the app, then commit.");
