import { route } from "./router.js";

const ids = document.getElementById("ids");
const matrix = document.getElementById("matrix");
const proof = document.getElementById("proof");
const limit = document.getElementById("limit");
const routeForm = document.getElementById("route-form");
const routeInput = document.getElementById("route-input");
const routeResult = document.getElementById("route-result");
const routeExamples = document.getElementById("route-examples");
const scan = document.getElementById("scan");

function addRow(list, label, value) {
  const dt = document.createElement("dt");
  const dd = document.createElement("dd");
  dt.textContent = label;
  dd.textContent = value;
  list.append(dt, dd);
}

function expectedLabel(expected) {
  return expected === "fail" ? "reject" : "pass";
}

function observedLabel(check) {
  if (check.expected === "fail") {
    return check.observed === "fail" ? "expected reject" : "unexpected pass";
  }
  return check.observed;
}

function hashCell(check) {
  const value = check.hash ?? check.detail;
  if (!check.explorer) return value;
  const link = document.createElement("a");
  link.href = check.explorer;
  link.textContent = value;
  link.rel = "noreferrer";
  return link;
}

async function loadEvidence() {
  const evidence = await fetch("./evidence.json").then((res) => res.json());

  addRow(ids, "Account", evidence.account);
  addRow(ids, "plain-take", evidence.contracts.plain_take);
  addRow(ids, "muxed-take", evidence.contracts.muxed_take);
  addRow(ids, "W address", evidence.contracts.muxed_contract_address);
  addRow(ids, "Ledger", String(evidence.latest_ledger_at_record));

  for (const check of evidence.checks) {
    const tr = document.createElement("tr");
    const observed = observedLabel(check);
    const name = document.createElement("td");
    const expected = document.createElement("td");
    const observedCell = document.createElement("td");
    const hash = document.createElement("td");
    name.textContent = check.name;
    expected.textContent = expectedLabel(check.expected);
    observedCell.textContent = observed;
    observedCell.className = check.expected === "fail" ? "reject" : "pass";
    hash.className = "hash";
    const cell = hashCell(check);
    if (typeof cell === "string") hash.textContent = cell;
    else hash.append(cell);
    tr.append(name, expected, observedCell, hash);
    matrix.append(tr);
  }

  const w = evidence.w_transfer_proof;
  addRow(proof, "Hash", w.hash);
  addRow(proof, "Sent to W", evidence.contracts.muxed_contract_address);
  addRow(proof, "Event to", w.credited_contract);
  addRow(proof, "to_muxed_id", w.to_muxed_id);
  addRow(proof, "W amount", `${w.amount_stroops} stroops`);
  addRow(
    proof,
    "C balance now",
    `${w.contract_balance_stroops} stroops. This is the C transfer plus the W transfer, 1 XLM each.`,
  );

  const taken = evidence.muxed_address_take;
  addRow(proof, "MuxedAddress hash", taken.hash);
  addRow(proof, "Returned address", taken.returned_address);
  addRow(proof, "Returned id", taken.returned_id);

  limit.textContent = evidence.honest_limit;

  const examples = [
    evidence.recipient,
    evidence.muxed_account,
    evidence.contracts.muxed_take,
    evidence.contracts.muxed_contract_address,
  ];
  routeInput.value = evidence.contracts.muxed_contract_address;
  for (const address of examples) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = address.slice(0, 1);
    button.title = address;
    button.addEventListener("click", () => {
      routeInput.value = address;
      routeAddress(address);
    });
    routeExamples.append(button);
  }
}

function routeAddress(address) {
  const result = route(address);
  routeResult.hidden = false;
  routeResult.textContent = JSON.stringify(result, null, 2);
}

async function loadScan() {
  const report = await fetch("./scan.json").then((res) => res.json());
  for (const item of report.rejects) {
    const block = document.createElement("p");
    const rules = item.findings.map((finding) => finding.rule).join(", ");
    block.textContent = `${item.name}: ${item.why}. Findings: ${rules || "none"}`;
    scan.append(block);
  }
  const good = document.createElement("p");
  good.textContent = `accepts: G/M/C/W destination check and base-address store. Findings: ${report.accepts.length}`;
  scan.append(good);
}

routeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  routeAddress(routeInput.value.trim());
});

await loadEvidence();
await loadScan();
routeAddress(routeInput.value);
