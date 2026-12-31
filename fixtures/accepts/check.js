import { StrKey } from "@stellar/stellar-sdk";

export function canPay(destination) {
  return (
    StrKey.isValidEd25519PublicKey(destination) ||
    StrKey.isValidMed25519PublicKey(destination) ||
    StrKey.isValidContract(destination) ||
    StrKey.isValidMuxedContract(destination)
  );
}

export function sendPath(destination) {
  if (StrKey.isValidContract(destination) || StrKey.isValidMuxedContract(destination)) {
    return "sac_transfer";
  }
  return "classic_payment_or_sac_transfer";
}
