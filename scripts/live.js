#!/usr/bin/env node
/**
 * Live Protocol 30 address matrix on Stellar testnet.
 * Records real transaction hashes. Does not invent chain activity.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Account,
  Address,
  Asset,
  BASE_FEE,
  Contract,
  Keypair,
  MuxedAccount,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  rpc,
} from "@stellar/stellar-sdk";
import { muxedAccount, muxedContract } from "../src/addresses.js";
import { proveWTransfer } from "../src/proof.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const EVIDENCE = join(ROOT, "evidence", "testnet.json");
const RPC_URL = "https://soroban-testnet.stellar.org";
const HORIZON = "https://horizon-testnet.stellar.org";
const NETWORK = Networks.TESTNET;
const IDENTITY = "address-harness";

function cliEnv() {
  const env = { ...process.env };
  delete env.CARGO_TARGET_DIR;
  return env;
}

function loadKeypair() {
  const secret = execFileSync("stellar", ["keys", "secret", IDENTITY], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("S"))
    .at(-1);
  if (!secret) throw new Error("could not load signing key for address-harness");
  return Keypair.fromSecret(secret);
}

function publicKey() {
  return execFileSync("stellar", ["keys", "public-key", IDENTITY], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .filter((line) => line.startsWith("G"))
    .at(-1);
}

async function friendbot(address) {
  const res = await fetch(`https://friendbot.stellar.org/?addr=${address}`);
  if (!res.ok && res.status !== 400) {
    throw new Error(`friendbot ${address}: ${res.status}`);
  }
}

function explorer(hash) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

function wasmHash(path) {
  return createHash("sha256").update(readFileSync(join(ROOT, path))).digest("hex");
}

async function recentTxHashes(account) {
  const res = await fetch(
    `${HORIZON}/accounts/${account}/transactions?order=desc&limit=20`,
  );
  if (!res.ok) throw new Error(`horizon transactions ${account}: ${res.status}`);
  const body = await res.json();
  return body._embedded.records.map((record) => record.hash);
}

async function submitClassic(server, keypair, builderFn) {
  const source = await server.getAccount(keypair.publicKey());
  const tx = builderFn(source).setTimeout(60).build();
  tx.sign(keypair);
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") {
    return {
      ok: false,
      hash: sent.hash ?? null,
      detail: JSON.stringify(sent.errorResult ?? sent),
    };
  }
  const hash = sent.hash;
  const result = await server.pollTransaction(hash);
  return {
    ok: result.status === "SUCCESS",
    hash,
    detail: result.status,
  };
}

async function submitSoroban(server, keypair, operation) {
  const source = await server.getAccount(keypair.publicKey());
  let tx = new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: NETWORK })
    .addOperation(operation)
    .setTimeout(60)
    .build();
  try {
    tx = await server.prepareTransaction(tx);
  } catch (err) {
    return { ok: false, hash: null, detail: String(err.message ?? err) };
  }
  tx.sign(keypair);
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") {
    return {
      ok: false,
      hash: sent.hash ?? null,
      detail: JSON.stringify(sent.errorResult ?? sent),
    };
  }
  const result = await server.pollTransaction(sent.hash);
  return {
    ok: result.status === "SUCCESS",
    hash: sent.hash,
    detail: result.status,
  };
}

function check(name, expected, observed) {
  return {
    name,
    expected,
    observed: observed.ok ? "pass" : "fail",
    match: (observed.ok ? "pass" : "fail") === expected,
    hash: observed.hash,
    explorer: observed.hash ? explorer(observed.hash) : null,
    detail: observed.detail,
  };
}

async function deploy(wasm, source) {
  const before = new Set(await recentTxHashes(source));
  const out = execFileSync(
    "stellar",
    [
      "contract",
      "deploy",
      "--wasm",
      wasm,
      "--source",
      IDENTITY,
      "--network",
      "testnet",
      "--",
    ],
    {
      encoding: "utf8",
      env: cliEnv(),
    },
  );
  const id = out
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("C"))
    .at(-1);
  if (!id) throw new Error(`deploy failed for ${wasm}: ${out}`);

  const after = await recentTxHashes(source);
  const fresh = after.filter((hash) => !before.has(hash)).reverse();
  const reusedWasm = fresh.length < 2;
  return {
    id,
    wasm_hash: wasmHash(wasm),
    upload_tx: reusedWasm ? null : fresh[0],
    deploy_tx: reusedWasm ? (fresh[0] ?? null) : fresh[1],
    upload_note: reusedWasm
      ? "Wasm was already installed on testnet, so this deploy reused the existing hash."
      : null,
  };
}

async function main() {
  mkdirSync(join(ROOT, "evidence"), { recursive: true });
  execFileSync("stellar", ["contract", "build"], {
    cwd: ROOT,
    stdio: "inherit",
    env: cliEnv(),
  });

  const keypair = loadKeypair();
  const source = publicKey();
  await friendbot(source);

  const recipient = Keypair.random();
  await friendbot(recipient.publicKey());

  const server = new rpc.Server(RPC_URL);
  const nativeSac = Asset.native().contractId(NETWORK);

  const plain = await deploy("target/wasm32v1-none/release/plain_take.wasm", source);
  const muxed = await deploy("target/wasm32v1-none/release/muxed_take.wasm", source);

  const mDest = muxedAccount(recipient.publicKey(), 123);
  const wDest = muxedContract(muxed.id, 456);
  const checks = [];

  checks.push(
    check(
      "classic payment to G",
      "pass",
      await submitClassic(server, keypair, (account) =>
        new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK }).addOperation(
          Operation.payment({
            destination: recipient.publicKey(),
            asset: Asset.native(),
            amount: "1",
          }),
        ),
      ),
    ),
  );

  checks.push(
    check(
      "classic payment to M",
      "pass",
      await submitClassic(server, keypair, (account) =>
        new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK }).addOperation(
          Operation.payment({
            destination: mDest,
            asset: Asset.native(),
            amount: "1",
          }),
        ),
      ),
    ),
  );

  let classicToC;
  try {
    classicToC = await submitClassic(server, keypair, (account) =>
      new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK }).addOperation(
        Operation.payment({
          destination: muxed.id,
          asset: Asset.native(),
          amount: "1",
        }),
      ),
    );
  } catch (err) {
    classicToC = { ok: false, hash: null, detail: String(err.message ?? err) };
  }
  checks.push(check("classic payment to C", "fail", classicToC));

  let classicToW;
  try {
    classicToW = await submitClassic(server, keypair, (account) =>
      new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK }).addOperation(
        Operation.payment({
          destination: wDest,
          asset: Asset.native(),
          amount: "1",
        }),
      ),
    );
  } catch (err) {
    classicToW = { ok: false, hash: null, detail: String(err.message ?? err) };
  }
  checks.push(check("classic payment to W", "fail", classicToW));

  const sacTransfer = (destination) =>
    submitSoroban(
      server,
      keypair,
      Operation.invokeContractFunction({
        contract: nativeSac,
        function: "transfer",
        args: [
          new Address(source).toScVal(),
          new Address(destination).toScVal(),
          nativeToScVal(10_000_000n, { type: "i128" }),
        ],
      }),
    );

  checks.push(check("SAC transfer to G", "pass", await sacTransfer(recipient.publicKey())));
  checks.push(check("SAC transfer to C", "pass", await sacTransfer(muxed.id)));
  checks.push(check("SAC transfer to M", "pass", await sacTransfer(mDest)));
  const sacToW = await sacTransfer(wDest);
  checks.push(check("SAC transfer to W", "pass", sacToW));

  checks.push(
    check(
      "plain Address arg with G",
      "pass",
      await submitSoroban(
        server,
        keypair,
        new Contract(plain.id).call("take", new Address(source).toScVal()),
      ),
    ),
  );

  checks.push(
    check(
      "plain Address arg with W",
      "fail",
      await submitSoroban(
        server,
        keypair,
        new Contract(plain.id).call("take", new Address(wDest).toScVal()),
      ),
    ),
  );

  checks.push(
    check(
      "MuxedAddress arg with W",
      "pass",
      await submitSoroban(
        server,
        keypair,
        new Contract(muxed.id).call("take", new Address(wDest).toScVal()),
      ),
    ),
  );

  let sorobanFromM;
  try {
    const raw = await server.getAccount(source);
    const muxedSource = new MuxedAccount(raw, "77");
    let tx = new TransactionBuilder(muxedSource, { fee: BASE_FEE, networkPassphrase: NETWORK })
      .addOperation(new Contract(plain.id).call("take", new Address(source).toScVal()))
      .setTimeout(60)
      .build();
    try {
      tx = await server.prepareTransaction(tx);
      tx.sign(keypair);
      const sent = await server.sendTransaction(tx);
      if (sent.status === "ERROR") {
        sorobanFromM = {
          ok: false,
          hash: sent.hash ?? null,
          detail: JSON.stringify(sent.errorResult ?? sent),
        };
      } else {
        const result = await server.pollTransaction(sent.hash);
        sorobanFromM = { ok: result.status === "SUCCESS", hash: sent.hash, detail: result.status };
      }
    } catch (err) {
      sorobanFromM = { ok: false, hash: null, detail: String(err.message ?? err) };
    }
  } catch (err) {
    sorobanFromM = { ok: false, hash: null, detail: String(err.message ?? err) };
  }
  checks.push(check("Soroban invoke with M source", "fail", sorobanFromM));

  if (!sacToW.ok || !sacToW.hash) {
    throw new Error("SAC transfer to W failed; cannot record the muxed-id proof");
  }
  const wTransferProof = await proveWTransfer({
    hash: sacToW.hash,
    expectedContract: muxed.id,
    expectedMuxId: "456",
    sourceAccount: source,
  });

  const latest = await server.getLatestLedger();
  const evidence = {
    network: "testnet",
    rpc: RPC_URL,
    protocol_note: "Testnet is on Protocol 30. This harness records live address-path results.",
    recorded_at: new Date().toISOString(),
    latest_ledger_at_record: latest.sequence,
    account: source,
    recipient: recipient.publicKey(),
    muxed_account: mDest,
    native_sac: nativeSac,
    contracts: {
      plain_take: plain.id,
      plain_take_upload_tx: plain.upload_tx,
      plain_take_deploy_tx: plain.deploy_tx,
      plain_take_wasm_hash: plain.wasm_hash,
      plain_take_upload_note: plain.upload_note,
      muxed_take: muxed.id,
      muxed_take_upload_tx: muxed.upload_tx,
      muxed_take_deploy_tx: muxed.deploy_tx,
      muxed_take_wasm_hash: muxed.wasm_hash,
      muxed_take_upload_note: muxed.upload_note,
      muxed_contract_address: wDest,
    },
    w_transfer_proof: wTransferProof,
    honest_limit:
      "This run checks SDK parsing, a destination router, a source scanner, and live testnet payment/contract paths. It does not test third-party wallet screens, exchange UIs, or production anchors.",
    checks,
    all_matched: checks.every((item) => item.match),
  };

  writeFileSync(EVIDENCE, JSON.stringify(evidence, null, 2) + "\n");
  console.log(JSON.stringify(evidence, null, 2));
  if (!evidence.all_matched) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
