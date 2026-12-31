import { classify, baseAddress, muxId, parseWithSdk } from "./addresses.js";

/**
 * Tell a wallet or anchor which payment path a destination address needs.
 * Classic Payment destinations are accounts. Contract balances move through SAC transfer.
 */
export function route(address) {
  const kind = classify(address);
  if (kind === "unknown") {
    return {
      address,
      kind,
      ok: false,
      classic_payment: false,
      sac_transfer: false,
      send_with: null,
      reason: "Not a G, M, C, or W address.",
    };
  }

  const parsed = parseWithSdk(address);
  const base = baseAddress(address);
  const id = muxId(address);

  if (kind === "G" || kind === "M") {
    return {
      address,
      kind,
      sdk_type: parsed.type,
      base,
      mux_id: id,
      ok: true,
      classic_payment: true,
      sac_transfer: true,
      send_with: "classic_payment_or_sac_transfer",
      reason:
        kind === "G"
          ? "Classic account. Payment or SAC transfer both work."
          : "Muxed account. Payment or SAC transfer both work. Credit the base G account and keep the mux id.",
    };
  }

  return {
    address,
    kind,
    sdk_type: parsed.type,
    base,
    mux_id: id,
    ok: true,
    classic_payment: false,
    sac_transfer: true,
    send_with: "sac_transfer",
    reason:
      kind === "C"
        ? "Contract account. Classic Payment rejects C. Use SAC transfer."
        : "Muxed contract address. Classic Payment rejects W. Use SAC transfer to the W address. The balance lands on the base C address and the event carries to_muxed_id.",
  };
}
