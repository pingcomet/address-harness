import {
  Address,
  MuxedAccount,
  Account,
  StrKey,
  encodeMuxedContractAddress,
  extractBaseAddress,
} from "@stellar/stellar-sdk";

export function classify(address) {
  if (StrKey.isValidEd25519PublicKey(address)) return "G";
  if (StrKey.isValidMed25519PublicKey(address)) return "M";
  if (StrKey.isValidContract(address)) return "C";
  if (StrKey.isValidMuxedContract(address)) return "W";
  return "unknown";
}

export function muxedAccount(gAddress, id) {
  return new MuxedAccount(new Account(gAddress, "0"), String(id)).accountId();
}

export function muxedContract(cAddress, id) {
  return encodeMuxedContractAddress(cAddress, String(id));
}

export function baseAddress(address) {
  const kind = classify(address);
  if (kind === "M" || kind === "W") return extractBaseAddress(address);
  return address;
}

export function muxId(address) {
  const kind = classify(address);
  if (kind === "M") return MuxedAccount.fromAddress(address, "0").id();
  if (kind === "W") {
    const raw = StrKey.decodeMuxedContract(address);
    return new DataView(raw.buffer, raw.byteOffset, raw.byteLength)
      .getBigUint64(32)
      .toString();
  }
  return null;
}

export function parseWithSdk(address) {
  const parsed = new Address(address);
  return { text: parsed.toString(), type: parsed.type };
}
