import {
  Address,
  Asset,
  BASE_FEE,
  Networks,
  Operation,
  TransactionBuilder,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";

const RPC_URL = "https://soroban-testnet.stellar.org";
const HORIZON = "https://horizon-testnet.stellar.org";

function jsonSafe(value) {
  return JSON.parse(
    JSON.stringify(value, (_, item) => (typeof item === "bigint" ? item.toString() : item)),
  );
}

export function parseTransferEvents(tx) {
  const groups = tx.events?.contractEventsXdr ?? [];
  const parsed = [];
  for (const group of groups) {
    for (const event of group) {
      const topics = event.body.v0.topics.map((topic) => scValToNative(topic));
      if (topics[0] !== "transfer") continue;
      parsed.push(
        jsonSafe({
          from: topics[1],
          to: topics[2],
          asset: topics[3] ?? null,
          data: scValToNative(event.body.v0.data),
        }),
      );
    }
  }
  return parsed;
}

export async function proveWTransfer({
  hash,
  expectedContract,
  expectedMuxId,
  sourceAccount,
  rpcUrl = RPC_URL,
  horizonUrl = HORIZON,
}) {
  const server = new rpc.Server(rpcUrl);
  const tx = await server.getTransaction(hash);
  if (tx.status !== "SUCCESS") {
    throw new Error(`W transfer ${hash} is ${tx.status}`);
  }

  const events = parseTransferEvents(tx);
  const transfer = events.find((event) => event.to === expectedContract);
  if (!transfer) {
    throw new Error(`no transfer event credited ${expectedContract} in ${hash}`);
  }

  const muxId = transfer.data?.to_muxed_id ?? null;
  if (String(muxId) !== String(expectedMuxId)) {
    throw new Error(`expected to_muxed_id ${expectedMuxId}, got ${muxId}`);
  }

  const horizonRes = await fetch(`${horizonUrl}/transactions/${hash}/operations`);
  if (!horizonRes.ok) throw new Error(`horizon operations ${hash}: ${horizonRes.status}`);
  const horizon = await horizonRes.json();
  const change = horizon._embedded.records
    .flatMap((record) => record.asset_balance_changes ?? [])
    .find((item) => item.to === expectedContract);
  if (!change) {
    throw new Error(`Horizon did not credit ${expectedContract} for ${hash}`);
  }
  if (String(change.destination_muxed_id) !== String(expectedMuxId)) {
    throw new Error(
      `Horizon destination_muxed_id ${change.destination_muxed_id} != ${expectedMuxId}`,
    );
  }

  const balance = await sacBalance(server, sourceAccount, expectedContract);
  return {
    hash,
    ledger: tx.ledger,
    credited_contract: transfer.to,
    to_muxed_id: String(muxId),
    amount_stroops: String(transfer.data.amount),
    horizon_destination_muxed_id: String(change.destination_muxed_id),
    horizon_amount: change.amount,
    contract_balance_stroops: balance,
    explorer: `https://stellar.expert/explorer/testnet/tx/${hash}`,
  };
}

export async function sacBalance(server, sourceAccount, holder) {
  const source = await server.getAccount(sourceAccount);
  const sac = Asset.native().contractId(Networks.TESTNET);
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.invokeContractFunction({
        contract: sac,
        function: "balance",
        args: [new Address(holder).toScVal()],
      }),
    )
    .setTimeout(30)
    .build();
  const sim = await server.simulateTransaction(tx);
  if (sim.error) throw new Error(`SAC balance simulation failed: ${sim.error}`);
  return scValToNative(sim.result.retval).toString();
}

export async function horizonSuccessful(hash, horizonUrl = HORIZON) {
  const res = await fetch(`${horizonUrl}/transactions/${hash}`);
  if (!res.ok) return { ok: false, detail: `horizon ${res.status}` };
  const body = await res.json();
  return { ok: body.successful === true, ledger: body.ledger, detail: body.successful ? "SUCCESS" : "FAILED" };
}
