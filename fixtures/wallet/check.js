// Wallet send form: reject anything that does not look like a classic account.
export function canPay(destination) {
  return destination.startsWith("G");
}
