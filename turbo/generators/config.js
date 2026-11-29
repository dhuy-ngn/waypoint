// Generators for packages and decision records (ADR 0004).
//
//   pnpm gen package
//   pnpm gen adr
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const kebabCase = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

const readText = (path) => readFileSync(path, "utf8");
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) =>
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);

// Fails loudly when the text to change is gone, so no edit is silently skipped.
function replaceOnce(text, search, replacement) {
  if (!text.includes(search)) throw new Error(`Could not find: ${search}`);
  return text.replace(search, () => replacement);
}

// Shared tools use the versions that other workspaces already use.
function versionOf(root, workspace, dependency) {
  const manifest = readJson(join(root, workspace, "package.json"));
  const version =
    manifest.dependencies?.[dependency] ??
    manifest.devDependencies?.[dependency];
  if (!version) throw new Error(`${workspace} does not list ${dependency}`);
  return version;
}

const sorted = (object) =>
  Object.fromEntries(
    Object.entries(object).sort(([a], [b]) => a.localeCompare(b)),
  );

function createPackage(root, { name, kind, tests }) {
  const dir = join(root, "packages", name);
  const isReact = kind === "react";
  const fromUtils = (dependency) =>
    versionOf(root, "packages/utils", dependency);
  const fromComponents = (dependency) =>
    versionOf(root, "packages/components", dependency);

  const dependencies = {};
  const devDependencies = {
    "@repo/typescript-config": "workspace:*",
    typescript: fromUtils("typescript"),
  };
  const scripts = { lint: "biome lint .", "check-types": "tsc --noEmit" };

  if (isReact) {
    dependencies.react = fromComponents("react");
    devDependencies["@types/react"] = fromComponents("@types/react");
  }

  if (tests) {
    scripts.test = "vitest run --passWithNoTests";
    devDependencies["@repo/vitest-config"] = "workspace:*";
    for (const dependency of ["vitest", "@vitest/coverage-istanbul"]) {
      devDependencies[dependency] = versionOf(
        root,
        "packages/vitest-config",
        dependency,
      );
    }
    if (isReact) {
      devDependencies.jsdom = versionOf(
        root,
        "packages/vitest-config",
        "jsdom",
      );
    }
  }

  mkdirSync(join(dir, "src"), { recursive: true });

  writeJson(join(dir, "package.json"), {
    name: `@waypoint/${name}`,
    version: "0.0.0",
    private: true,
    type: "module",
    exports: {
      "./*": isReact ? "./src/*.tsx" : "./src/*.ts",
      // Tests sit beside their code, so keep them from being imported.
      "./*.test": null,
    },
    scripts,
    ...(isReact && { dependencies: sorted(dependencies) }),
    devDependencies: sorted(devDependencies),
  });

  writeJson(join(dir, "tsconfig.json"), {
    extends: `@repo/typescript-config/${isReact ? "react-library" : "base"}.json`,
    compilerOptions: {
      module: "ESNext",
      moduleResolution: "Bundler",
      noEmit: true,
    },
    // Without this, tsc fails while the package has no source files.
    files: [],
    include: ["src"],
    exclude: ["node_modules", "dist"],
  });

  if (tests) {
    const config = isReact
      ? 'import { uiConfig } from "@repo/vitest-config/ui";\n\nexport default uiConfig;\n'
      : 'import { baseConfig } from "@repo/vitest-config/base";\n\nexport default baseConfig;\n';
    writeFileSync(join(dir, "vitest.config.ts"), config);
  }
}

// The coverage merge lists each package's test task by name.
function addToCoverageReport(root, name) {
  const path = join(root, "packages/vitest-config/turbo.json");
  const text = readText(path);
  const updated = replaceOnce(
    text,
    '"web#test"',
    `"web#test", "@waypoint/${name}#test"`,
  );
  writeFileSync(path, updated);
}

// Tailwind only finds classes in the paths that the app lists.
function addTailwindSource(root, name) {
  const path = join(root, "apps/web/app/globals.css");
  const css = readText(path).trimEnd();
  writeFileSync(
    path,
    `${css}\n@source "../../../packages/${name}/src/**/*.{ts,tsx}";\n`,
  );
}

// So that what the generator writes passes the format check in CI.
const format = (root, paths) =>
  execFileSync("pnpm", ["exec", "biome", "format", "--write", ...paths], {
    cwd: root,
    stdio: "inherit",
  });

const slugify = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function today() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function createAdr(root, title) {
  const dir = join(root, "docs/adr");
  const numbers = readdirSync(dir)
    .map((file) => /^(\d{4})-.*\.md$/.exec(file)?.[1])
    .filter(Boolean)
    .map(Number);
  const number = String(Math.max(0, ...numbers) + 1).padStart(4, "0");
  const file = `${number}-${slugify(title)}.md`;

  // The first comment explains how to copy the template, so drop it.
  let text = readText(join(dir, "0000-template.md")).replace(
    /<!--[\s\S]*?-->\n\n/,
    "",
  );
  text = replaceOnce(text, "# NNNN. Title", `# ${number}. ${title}`);
  text = replaceOnce(
    text,
    "- Status: Proposed | Accepted | Superseded by NNNN",
    "- Status: Proposed",
  );
  text = replaceOnce(text, "- Date: YYYY-MM-DD", `- Date: ${today()}`);

  writeFileSync(join(dir, file), text, { flag: "wx" });
  return `docs/adr/${file}`;
}

export default function generator(plop) {
  plop.setGenerator("package", {
    description: "A new package in packages/",
    prompts: [
      {
        type: "input",
        name: "name",
        message: "Package name, without @waypoint/:",
        validate: (name) =>
          kebabCase.test(name) || "Use lowercase words joined by hyphens.",
      },
      {
        type: "list",
        name: "kind",
        message: "Package type:",
        choices: [
          { name: "TypeScript library", value: "ts" },
          { name: "React library", value: "react" },
        ],
      },
      {
        type: "input",
        name: "purpose",
        message: "Purpose, in one sentence:",
        validate: (purpose) => purpose.trim() !== "" || "Enter a purpose.",
      },
      { type: "confirm", name: "tests", message: "Set up tests?" },
    ],
    actions: [
      (answers) => {
        const { name, kind, tests, purpose, turbo } = answers;
        const { root } = turbo.paths;

        // Check again here: answers passed with --args can skip the prompts.
        if (!kebabCase.test(name)) throw new Error(`Invalid name: ${name}`);
        if (!["ts", "react"].includes(kind)) {
          throw new Error(`Type must be "ts" or "react", not "${kind}".`);
        }
        if (existsSync(join(root, "packages", name))) {
          throw new Error(`packages/${name} already exists.`);
        }

        const hasTests = tests === true || tests === "true";
        const isReact = kind === "react";
        createPackage(root, { name, kind, tests: hasTests });

        const template = readText(
          join(root, "turbo/generators/templates/package-readme.md.hbs"),
        );
        writeFileSync(
          join(root, "packages", name, "README.md"),
          plop.renderString(template, {
            name,
            purpose: purpose.trim(),
            isReact,
            hasTests,
            extension: isReact ? "tsx" : "ts",
          }),
        );

        if (hasTests) addToCoverageReport(root, name);
        if (isReact) addTailwindSource(root, name);

        format(root, [
          `packages/${name}`,
          "packages/vitest-config/turbo.json",
          "apps/web/app/globals.css",
        ]);

        return `Created packages/${name}. Check that pnpm-lock.yaml changed (if not, run "pnpm install"), and commit it with the package.`;
      },
    ],
  });

  plop.setGenerator("adr", {
    description: "The next numbered decision record",
    prompts: [
      {
        type: "input",
        name: "title",
        message: "Title:",
        validate: (title) =>
          slugify(title) !== "" || "Enter a title with letters or numbers.",
      },
    ],
    actions: [
      ({ title, turbo }) => {
        if (!slugify(title)) throw new Error("The title is empty.");
        return `Created ${createAdr(turbo.paths.root, title.trim())}`;
      },
    ],
  });
}
