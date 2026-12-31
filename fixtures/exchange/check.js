import { StrKey } from "@stellar/stellar-sdk";

// Exchange deposit parser written before muxed contract addresses.
export function acceptDeposit(destination) {
  return (
    StrKey.isValidEd25519PublicKey(destination) ||
    StrKey.isValidMed25519PublicKey(destination) ||
    StrKey.isValidContract(destination)
  );
}
