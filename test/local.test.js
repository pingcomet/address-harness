import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import {
  classify,
  muxedAccount,
  muxedContract,
  baseAddress,
  muxId,
  parseWithSdk,
} from "../src/addresses.js";
import { route } from "../src/route.js";
import { scanPath } from "../src/scan.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTRACT = "CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM";

test("classifies G, M, C, and W addresses", () => {
  const g = Keypair.random().publicKey();
  const m = muxedAccount(g, 123);
  const w = muxedContract(CONTRACT, 456);

  assert.equal(classify(g), "G");
  assert.equal(classify(m), "M");
  assert.equal(classify(CONTRACT), "C");
  assert.equal(classify(w), "W");
  assert.equal(classify("not-an-address"), "unknown");
  assert.equal(StrKey.isValidMuxedContract(w), true);
});

test("SDK Address parser accepts all four Protocol 30 address types", () => {
  const g = Keypair.random().publicKey();
  const m = muxedAccount(g, 7);
  const w = muxedContract(CONTRACT, 9);

  assert.equal(parseWithSdk(g).type, "account");
  assert.equal(parseWithSdk(m).type, "muxedAccount");
  assert.equal(parseWithSdk(CONTRACT).type, "contract");
  assert.equal(parseWithSdk(w).type, "muxedContract");
});

test("muxed addresses decode back to the underlying G or C address and id", () => {
  const g = Keypair.random().publicKey();
  const m = muxedAccount(g, 1);
  const w = muxedContract(CONTRACT, 2);

  assert.equal(baseAddress(m), g);
  assert.equal(baseAddress(w), CONTRACT);
  assert.equal(muxId(m), "1");
  assert.equal(muxId(w), "2");
  assert.equal(muxId(g), null);
  assert.equal(muxId(CONTRACT), null);
  assert.equal(m.startsWith("M"), true);
  assert.equal(w.startsWith("W"), true);
});

test("router sends account destinations to classic or SAC and contract destinations to SAC", () => {
  const g = Keypair.random().publicKey();
  const m = muxedAccount(g, 77);
  const w = muxedContract(CONTRACT, 88);

  const gRoute = route(g);
  assert.equal(gRoute.send_with, "classic_payment_or_sac_transfer");
  assert.equal(gRoute.classic_payment, true);
  assert.equal(gRoute.sac_transfer, true);
  assert.equal(gRoute.mux_id, null);

  const mRoute = route(m);
  assert.equal(mRoute.base, g);
  assert.equal(mRoute.mux_id, "77");
  assert.equal(mRoute.classic_payment, true);
  assert.equal(mRoute.sac_transfer, true);

  const cRoute = route(CONTRACT);
  assert.equal(cRoute.send_with, "sac_transfer");
  assert.equal(cRoute.classic_payment, false);
  assert.equal(cRoute.sac_transfer, true);
  assert.equal(cRoute.mux_id, null);

  const wRoute = route(w);
  assert.equal(wRoute.send_with, "sac_transfer");
  assert.equal(wRoute.base, CONTRACT);
  assert.equal(wRoute.mux_id, "88");
  assert.equal(wRoute.classic_payment, false);
  assert.equal(wRoute.sac_transfer, true);

  const bad = route("not-an-address");
  assert.equal(bad.ok, false);
  assert.equal(bad.send_with, null);
});

test("scanner flags wallet, exchange, ramp, and contract fixtures", () => {
  const wallet = scanPath(join(ROOT, "fixtures", "wallet"));
  const exchange = scanPath(join(ROOT, "fixtures", "exchange"));
  const ramp = scanPath(join(ROOT, "fixtures", "ramp"));
  const contract = scanPath(join(ROOT, "fixtures", "contract"));
  const accepts = scanPath(join(ROOT, "fixtures", "accepts"));

  assert.equal(wallet.some((finding) => finding.rule === "g-prefix-only"), true);
  assert.equal(exchange.some((finding) => finding.rule === "contract-without-w"), true);
  assert.equal(ramp.some((finding) => finding.rule === "incomplete-destination-parser"), true);
  assert.equal(contract.some((finding) => finding.rule === "muxed-storage-key"), true);
  assert.equal(accepts.length, 0);
});

test("scanner does not flag the harness source or live script", () => {
  assert.equal(scanPath(join(ROOT, "src")).length, 0);
  assert.equal(scanPath(join(ROOT, "scripts")).length, 0);
  assert.equal(scanPath(join(ROOT, "contracts")).length, 0);
});
