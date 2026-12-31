#!/usr/bin/env node
/**
 * Build the static judge page in docs/. GitHub Pages serves that folder.
 * The page reads the recorded matrix. It does not need a signing key.
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { scanPath } from "../src/scan.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "docs");

mkdirSync(DOCS, { recursive: true });
copyFileSync(join(ROOT, "evidence", "testnet.json"), join(DOCS, "evidence.json"));

const cases = [
  ["wallet", "G-prefix destination check"],
  ["exchange", "C accepted, W never checked"],
  ["ramp", "G-only StrKey destination check"],
  ["contract", "MuxedAddress used as a storage key"],
];
const report = {
  rejects: cases.map(([name, why]) => ({
    name,
    why,
    findings: scanPath(join(ROOT, "fixtures", name)),
  })),
  accepts: scanPath(join(ROOT, "fixtures", "accepts")),
};
writeFileSync(join(DOCS, "scan.json"), `${JSON.stringify(report, null, 2)}\n`);

const bundled = spawnSync(
  "npx",
  [
    "--yes",
    "esbuild",
    "src/route.js",
    "--bundle",
    "--format=esm",
    "--platform=browser",
    "--outfile=docs/router.js",
  ],
  { cwd: ROOT, stdio: "inherit" },
);
if (bundled.status !== 0) {
  process.exit(bundled.status ?? 1);
}
