# Address Harness

## How to run

```bash
npm install
npm run judge
```

`npm run judge` runs `npm test` and `npm run demo`.

Public page: `https://sarthakpandit004.github.io/address-harness/`

Optional local page:

```bash
npm run ui
```

Open `http://127.0.0.1:4173`.

No environment variables or secrets are required for the judge path, the fixture scan, or `npm run verify`.

`npm run live` repeats the testnet matrix and needs a funded Stellar CLI identity named `address-harness`. Judges can read the recorded matrix with `npm run demo`.

## What judges should see

- Local tests pass for `G`, `M`, `C`, and `W` parsing, routing, and scanning.
- The plain-take contract rejects a muxed contract address.
- The muxed-take contract accepts a muxed contract address and returns the underlying `C` address plus the id.
- muxed-take stores under the base `C` address.
- Classic payments to `C` or `W` are expected rejects. SAC transfers to `W` succeed.
- The `W` transfer proof shows the balance credited the underlying `C` contract and the event carried `to_muxed_id` `456`.
- The MuxedAddress take with `W` returned `CBVQ5TDSWIBANPWHBXPM55XHKYTHHWAPTVSOM7NVIO2ET7BDEL3O3BSG` and id `456`.

## Testnet

See `evidence/testnet.json` for contract IDs and transaction hashes.

Keep these recorded values unchanged:

- plain-take `CB6AGT2YXZBJLPGB3HR74BM4GIEXRYYX5NUBFPB3KVHVAK57HYEDOFM4`
- muxed-take `CBVQ5TDSWIBANPWHBXPM55XHKYTHHWAPTVSOM7NVIO2ET7BDEL3O3BSG`
- SAC transfer to `W` `0073076791bded41a8daf39d8632b8a3b4defb5be5ccd6fcaabf5204e397c044`

The address `CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD2KM` is a local parser stand-in, not a deployed contract.

## Secrets

No secrets are required to run the tests. Live deploy uses a local Stellar CLI identity. Do not commit `~/.config/stellar/identity`.
