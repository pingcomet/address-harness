#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, MuxedAddress};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Taken {
    pub address: Address,
    pub id: Option<u64>,
}

/// Accepts `Address` or `MuxedAddress`, including Protocol 30 `W` addresses.
#[contract]
pub struct MuxedTake;

#[contractimpl]
impl MuxedTake {
    pub fn take(_env: Env, addr: MuxedAddress) -> Taken {
        Taken {
            address: addr.address(),
            id: addr.id(),
        }
    }

    /// Stores a value under the base address. CAP-84 forbids a `W` storage key,
    /// so the mux id is stripped before the write.
    pub fn store(env: Env, addr: MuxedAddress) {
        env.storage().persistent().set(&addr.address(), &1u32);
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, MuxedAddress as _};
    use soroban_sdk::{Address, Env, MuxedAddress};

    #[test]
    fn accepts_plain_and_muxed_addresses() {
        let env = Env::default();
        let contract = env.register(MuxedTake, ());
        let client = MuxedTakeClient::new(&env, &contract);

        let account = Address::generate(&env);
        let taken = client.take(&account);
        assert_eq!(taken.address, account);
        assert_eq!(taken.id, None);

        let muxed_account = MuxedAddress::new(&account, 42);
        let taken = client.take(&muxed_account);
        assert_eq!(taken.address, account);
        assert_eq!(taken.id, Some(42));

        let muxed_contract = MuxedAddress::new(&contract, 99);
        let taken = client.take(&muxed_contract);
        assert_eq!(taken.address, contract);
        assert_eq!(taken.id, Some(99));
        let strkey = muxed_contract.to_strkey();
        let mut buf = [0u8; 69];
        strkey.copy_into_slice(&mut buf[..strkey.len() as usize]);
        assert_eq!(buf[0], b'W');
    }

    #[test]
    fn stores_under_the_base_contract_address() {
        let env = Env::default();
        let contract = env.register(MuxedTake, ());
        let client = MuxedTakeClient::new(&env, &contract);
        let muxed = MuxedAddress::new(&contract, 5);
        client.store(&muxed);
        env.as_contract(&contract, || {
            assert!(env.storage().persistent().has(&contract));
        });
    }
}
