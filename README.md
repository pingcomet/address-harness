# Address Harness

Address Harness checks which Stellar payment and contract paths accept `G`, `M`, `C`, and `W` addresses on Protocol 30.

**Who it is for:** wallet, exchange, ramp, and Soroban contract authors.

A classic payment can pay a `G` or `M` address. It cannot pay a `C` or `W` address. SAC `transfer` can pay all four. A contract function that takes plain `Address` rejects `W`. A function that takes `MuxedAddress` accepts `W` and can return the base `C` plus the id. When SAC `transfer` pays a `W` address, the balance credits the underlying `C` contract and the event carries `to_muxed_id`.

## How to run

```bash
npm install
npm run judge
```

`npm run judge` runs `npm test` and then `npm run demo`.

Public page: [https://sarthakpandit004.github.io/address-harness/](https://sarthakpandit004.github.io/address-harness/)

To open the same page locally:

```bash
npm run ui
```

Then open `http://127.0.0.1:4173`. The page reads the recorded testnet matrix. It does not need a signing key.

Requirements for the judge path: Node 22.12 or later, and Rust stable. No environment variables or secrets are required.

`npm test` runs the contract tests and the local parser, router, and scanner tests. Expected: all pass.

`npm run demo` prints the recorded testnet matrix, full transaction hashes, expected rejects, and the `W` transfer proof. It does not need a signing key or network access.

Optional:

```bash
npm run scan-fixtures
npm run verify
```

`npm run scan-fixtures` runs the destination-check heuristic on wallet, exchange, ramp, and contract fixtures. It is a source scan, not a wallet or exchange integration test.

`npm run verify` re-reads the recorded hashes from Horizon and RPC. It needs network access. It does not need a signing key.

`npm run live` repeats the testnet matrix. It needs Stellar CLI 30, the `wasm32v1-none` target, and a funded Stellar CLI identity named `address-harness`. Judges do not need to run it.

## Testnet

These contracts and transactions are live on Stellar testnet.

| Item | ID or hash |
| --- | --- |
| Account | `GAIHSWSXXQCQCT5NJVXUUMNAKF42PSN2XIQYT3MM5RDFYH5DLKCZYVGV` |
| plain-take | [`CB6AGT2YXZBJLPGB3HR74BM4GIEXRYYX5NUBFPB3KVHVAK57HYEDOFM4`](https://stellar.expert/explorer/testnet/contract/CB6AGT2YXZBJLPGB3HR74BM4GIEXRYYX5NUBFPB3KVHVAK57HYEDOFM4) |
| muxed-take | [`CBVQ5TDSWIBANPWHBXPM55XHKYTHHWAPTVSOM7NVIO2ET7BDEL3O3BSG`](https://stellar.expert/explorer/testnet/contract/CBVQ5TDSWIBANPWHBXPM55XHKYTHHWAPTVSOM7NVIO2ET7BDEL3O3BSG) |
| SAC transfer to `W` | [`0073076791bded41a8daf39d8632b8a3b4defb5be5ccd6fcaabf5204e397c044`](https://stellar.expert/explorer/testnet/tx/0073076791bded41a8daf39d8632b8a3b4defb5be5ccd6fcaabf5204e397c044) |
| MuxedAddress take with `W` | [`c71d4eaa1ecdb8cf5852964a8b24042ef610f770155d7807e45220d74704c104`](https://stellar.expert/explorer/testnet/tx/c71d4eaa1ecdb8cf5852964a8b24042ef610f770155d7807e45220d74704c104) |
| Classic payment to `M` | [`bb051545f3adbd4446844136fec581977e61600be8bc2ae932ed31121cd6e3f2`](https://stellar.expert/explorer/testnet/tx/bb051545f3adbd4446844136fec581977e61600be8bc2ae932ed31121cd6e3f2) |

The `W` transfer credited `CBVQ5TDSWIBANPWHBXPM55XHKYTHHWAPTVSOM7NVIO2ET7BDEL3O3BSG` and carried `to_muxed_id` `456`. The MuxedAddress call returned that same `C` address and id `456`.

Full matrix, deploy hashes, and Wasm hashes: [`evidence/testnet.json`](evidence/testnet.json).

The stand-in address `CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM` is used only in local parser tests. It is not a deployed contract.

## Expected live results

| Check | Expected |
| --- | --- |
| Classic payment to `G` | pass |
| Classic payment to `M` | pass |
| Classic payment to `C` | expected reject |
| Classic payment to `W` | expected reject |
| SAC transfer to `G`, `C`, `M`, `W` | pass |
| SAC transfer to `W` credits the base `C` and emits `to_muxed_id` | pass |
| plain `Address` arg with `G` | pass |
| plain `Address` arg with `W` | expected reject |
| `MuxedAddress` arg with `W` | pass |
| Soroban invoke with `M` source | expected reject |

The recorded run matched every expected result.

## Unfinished / mocked / out of scope

- This harness tests SDK parsing, routing, source scanning, and live testnet payment and contract paths.
- It does not test third-party wallet screens, exchange UIs, or production anchors.
- Failed classic payments to `C` or `W` are rejected before submission, so those two checks have no transaction hash.
- The plain-`Address` call with `W` fails in simulation, so that check has no transaction hash.
- Tests use local contract registration. Live deploys use the Wasm hashes in `evidence/testnet.json`.
- Only native XLM was used on testnet. Issued-asset SAC transfers still need an authorized trustline on the base `G` account.
- SAC `W` support is on `transfer`. Other SAC methods still take plain `Address`.
- muxed-take has no withdraw function. XLM sent to that contract stays there.
- The muxed-take store path writes under the base `C` address. CAP-84 also forbids a `W` storage key.

## Sources

- [Bell, Protocol 30 upgrade guide](https://stellar.org/blog/developers/bell-protocol-30-upgrade-guide)
- [Send to and receive payments from contract accounts](https://developers.stellar.org/docs/build/guides/transactions/send-and-receive-c-accounts)
- [Muxed accounts and memos](https://developers.stellar.org/docs/build/guides/transactions/pooled-accounts-muxed-accounts-memos)
- [CAP-84](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0084.md)
