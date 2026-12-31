import { StrKey } from "@stellar/stellar-sdk";

// Off-ramp payout check that only accepts a classic G account.
export function canPayout(destination) {
  return StrKey.isValidEd25519PublicKey(destination);
}
