#!/usr/bin/env node
/**
 * Re-check the recorded testnet matrix against Horizon and RPC.
 * No signing key is required.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { proveWTransfer, horizonSuccessful } from "../src/proof.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EVIDENCE = join(ROOT, "evidence", "testnet.json");

async function main() {
  const evidence = JSON.parse(readFileSync(EVIDENCE, "utf8"));
  const results = [];

  for (const check of evidence.checks) {
    if (!check.hash) {
      results.push({ name: check.name, ok: check.match, detail: "no hash, expected failure" });
      continue;
    }
    const horizon = await horizonSuccessful(check.hash);
    results.push({
      name: check.name,
      hash: check.hash,
      ok: horizon.ok,
      detail: horizon.detail,
      ledger: horizon.ledger,
    });
  }

  const wCheck = evidence.checks.find((check) => check.name === "SAC transfer to W");
  if (!wCheck?.hash) throw new Error("recorded evidence has no SAC transfer to W hash");

  const proof = await proveWTransfer({
    hash: wCheck.hash,
    expectedContract: evidence.contracts.muxed_take,
    expectedMuxId: "456",
    sourceAccount: evidence.account,
  });

  const hashesOk = results.every((item) => item.ok);
  const report = {
    verified_at: new Date().toISOString(),
    hashes_ok: hashesOk,
    checks: results,
    w_transfer_proof: proof,
  };

  if (process.argv.includes("--write")) {
    evidence.w_transfer_proof = proof;
    writeFileSync(EVIDENCE, JSON.stringify(evidence, null, 2) + "\n");
  }

  console.log(JSON.stringify(report, null, 2));
  if (!hashesOk) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
