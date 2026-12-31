import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SKIP = new Set(["node_modules", "target", ".git", "dist", "coverage"]);
const EXT = /\.(js|mjs|cjs|ts|tsx|rs)$/;

const RULES = [
  {
    id: "g-prefix-only",
    test: (line) =>
      /\b(destination|recipient|address|dest|payee|to)\.startsWith\(\s*['"]G['"]\s*\)/.test(line),
    message:
      "This destination check accepts only addresses that start with G. SAC transfer can also pay M, C, or W.",
  },
  {
    id: "first-char-g",
    test: (line) =>
      /\b(destination|recipient|address|dest|payee|to)\[0\]\s*===?\s*['"]G['"]/.test(line) ||
      /\b(destination|recipient|address|dest|payee|to)\.charAt\(0\)\s*===?\s*['"]G['"]/.test(line),
    message: "This destination check branches on the first character being G. Parse the address instead.",
  },
];

function looksLikeDestinationCheck(text) {
  return /destination|recipient|payee|withdraw|deposit|payout|sendTo|canPay/i.test(text);
}

export function scanFile(path, text) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  const destinationCheck = looksLikeDestinationCheck(text);
  const hasEd25519 = /isValidEd25519PublicKey\(/.test(text);
  const hasMuxedAccount = /isValidMed25519PublicKey\(/.test(text);
  const hasContract = /isValidContract\(/.test(text);
  const hasMuxedContract = /isValidMuxedContract\(/.test(text);
  const storesMuxedKey =
    /addr:\s*MuxedAddress/.test(text) &&
    /persistent\(\)\.set\(&addr,/.test(text) &&
    !/persistent\(\)\.set\(&addr\.address\(\)/.test(text);

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
    for (const rule of RULES) {
      if (rule.test(line)) {
        findings.push({
          file: path,
          line: index + 1,
          rule: rule.id,
          message: rule.message,
          text: trimmed,
        });
      }
    }
  });

  if (destinationCheck && hasEd25519 && !(hasMuxedAccount && hasContract && hasMuxedContract)) {
    findings.push({
      file: path,
      line: 1,
      rule: "incomplete-destination-parser",
      message:
        "This destination check uses isValidEd25519PublicKey and does not also accept M, C, and W.",
      text: "isValidEd25519PublicKey without the full G/M/C/W set",
    });
  }

  if (destinationCheck && hasContract && !hasMuxedContract) {
    findings.push({
      file: path,
      line: 1,
      rule: "contract-without-w",
      message: "This destination check accepts C and never checks W. A Protocol 30 contract destination can be muxed.",
      text: "isValidContract without isValidMuxedContract",
    });
  }

  if (storesMuxedKey) {
    findings.push({
      file: path,
      line: 1,
      rule: "muxed-storage-key",
      message: "This contract stores a MuxedAddress as the key. Store the base address and the mux id separately.",
      text: "persistent().set(&addr, ...) with a MuxedAddress parameter",
    });
  }

  return findings;
}

export function scanPath(root) {
  const findings = [];
  walk(root, root, findings);
  return findings;
}

function walk(root, current, findings) {
  const stat = statSync(current);
  if (stat.isDirectory()) {
    for (const name of readdirSync(current)) {
      if (SKIP.has(name)) continue;
      walk(root, join(current, name), findings);
    }
    return;
  }
  if (!EXT.test(current)) return;
  const text = readFileSync(current, "utf8");
  for (const finding of scanFile(relative(root, current) || current, text)) {
    findings.push(finding);
  }
}
