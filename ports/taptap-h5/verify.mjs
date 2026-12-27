import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const game = resolve(here, "../../too-close");
const modules = [
  "bots/steerClear", "bots/think", "car/bodies", "car/drive", "car/walls",
  "round/leader", "royale/fire", "storm/path", "world/fields", "world/land",
  "world/props", "world/solids",
];
const suites = ["bots", "drive", "leader", "steerClear", "twoStorms"];

// Keep resolution out of too-close/node_modules, where three is a Spawnite fork.
const root = mkdtempSync(join(here, "check-"));
try {
  for (const path of [
    ...modules.map(name => `src/${name}.ts`),
    ...suites.map(name => `test/${name}.test.ts`),
  ]) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(game, path), target);
  }
  const result = spawnSync(process.execPath, [
    join(here, "node_modules/vitest/vitest.mjs"),
    "run", "--maxWorkers=2", "--testTimeout=30000",
  ], { cwd: root, stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(root, { recursive: true });
}
