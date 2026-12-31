#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { route } from "./route.js";
import { scanPath } from "./scan.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EVIDENCE = join(ROOT, "evidence", "testnet.json");

function usage() {
  console.log(`Address Harness

Usage:
  node src/cli.js demo
  node src/cli.js route <G|M|C|W address>
  node src/cli.js scan <file-or-directory>
  node src/cli.js scan-fixtures
`);
}

function printRoute(address) {
  const result = route(address);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}

function printScan(target) {
  const findings = scanPath(target);
  if (findings.length === 0) {
    console.log(`No Protocol 30 address-check findings in ${target}`);
    return;
  }
  for (const finding of findings) {
    console.log(`${finding.file}:${finding.line}  ${finding.rule}`);
    console.log(`  ${finding.message}`);
    console.log(`  ${finding.text}`);
  }
  console.log(`\n${findings.length} finding(s)`);
  process.exitCode = 1;
}

function resultLabel(expected, observed) {
  if (expected === "fail") return observed === "fail" ? "expected reject" : "unexpected pass";
  return observed;
}

function printDemo() {
  const evidence = JSON.parse(readFileSync(EVIDENCE, "utf8"));
  console.log("Address Harness");
  console.log("Judge path: npm test && npm run demo");
  console.log(`Network: ${evidence.network}  ledger ${evidence.latest_ledger_at_record}`);
  console.log(`plain-take  ${evidence.contracts.plain_take}`);
  console.log(`muxed-take  ${evidence.contracts.muxed_take}`);
  console.log(`W address   ${evidence.contracts.muxed_contract_address}`);
  console.log("");
  console.log("Live matrix");
  for (const check of evidence.checks) {
    const expected = check.expected === "fail" ? "reject" : "pass";
    const observed = resultLabel(check.expected, check.observed);
    console.log(`${check.name}`);
    console.log(`  expected  ${expected}`);
    console.log(`  observed  ${observed}`);
    if (check.hash) {
      console.log(`  hash      ${check.hash}`);
    } else {
      console.log(`  hash      none`);
      console.log(`  reason    ${check.detail}`);
    }
  }

  console.log("");
  if (evidence.w_transfer_proof) {
    const proof = evidence.w_transfer_proof;
    console.log("W transfer proof");
    console.log(`  hash            ${proof.hash}`);
    console.log(`  sent to W       ${evidence.contracts.muxed_contract_address}`);
    console.log(`  event to        ${proof.credited_contract}`);
    console.log(`  to_muxed_id     ${proof.to_muxed_id}`);
    console.log(`  W amount        ${proof.amount_stroops} stroops`);
    console.log(`  C balance now   ${proof.contract_balance_stroops} stroops`);
    console.log(
      `  note            ${proof.contract_balance_stroops} stroops is the C transfer plus the W transfer, 1 XLM each.`,
    );
  }

  if (evidence.muxed_address_take) {
    const taken = evidence.muxed_address_take;
    console.log("");
    console.log("MuxedAddress take with W");
    console.log(`  hash              ${taken.hash}`);
    console.log(`  returned address  ${taken.returned_address}`);
    console.log(`  returned id       ${taken.returned_id}`);
  }

  console.log("");
  console.log("What each audience should change");
  console.log("  wallet    Parse G, M, C, and W. Pay C or W with SAC transfer, not classic Payment.");
  console.log("  exchange  A W deposit credits the base C. The user id is to_muxed_id, not the W string.");
  console.log("  ramp      Do not accept destinations with isValidEd25519PublicKey alone.");
  console.log("  contract  Take MuxedAddress if callers may pass W. Store the base C and the id separately.");
  console.log("");
  console.log("Route examples from the recorded testnet run");
  for (const address of [
    evidence.recipient,
    evidence.muxed_account,
    evidence.contracts.muxed_take,
    evidence.contracts.muxed_contract_address,
  ]) {
    const result = route(address);
    console.log(`  ${result.kind}  ${result.send_with}  ${address}`);
  }
  console.log("");
  console.log(evidence.honest_limit);
  if (!evidence.all_matched) process.exitCode = 1;
}

function scanFixtures() {
  const cases = [
    ["wallet", "G-prefix destination check"],
    ["exchange", "C accepted, W never checked"],
    ["ramp", "G-only StrKey destination check"],
    ["contract", "MuxedAddress used as a storage key"],
  ];

  let failed = false;
  for (const [name, why] of cases) {
    const findings = scanPath(join(ROOT, "fixtures", name));
    console.log(`fixtures/${name}: ${why}`);
    if (findings.length === 0) {
      console.log("  no finding");
      failed = true;
      continue;
    }
    for (const finding of findings) {
      console.log(`  ${finding.rule}: ${finding.message}`);
    }
  }

  const good = scanPath(join(ROOT, "fixtures", "accepts"));
  console.log("fixtures/accepts: G/M/C/W destination check and base-address store");
  console.log(`  findings: ${good.length}`);
  if (good.length !== 0) failed = true;
  if (failed) process.exitCode = 1;
}

const [cmd, arg] = process.argv.slice(2);

if (!cmd || cmd === "help" || cmd === "--help") {
  usage();
} else if (cmd === "demo") {
  printDemo();
} else if (cmd === "route") {
  if (!arg) {
    usage();
    process.exitCode = 1;
  } else {
    printRoute(arg);
  }
} else if (cmd === "scan") {
  if (!arg) {
    usage();
    process.exitCode = 1;
  } else {
    printScan(arg);
  }
} else if (cmd === "scan-fixtures") {
  scanFixtures();
} else {
  usage();
  process.exitCode = 1;
}
