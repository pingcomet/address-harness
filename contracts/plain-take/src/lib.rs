#![no_std]

use soroban_sdk::{contract, contractimpl, Address, Env};

/// Accepts only a plain `Address`. Protocol 30 rejects a `W` argument here.
#[contract]
pub struct PlainTake;

#[contractimpl]
impl PlainTake {
    pub fn take(_env: Env, addr: Address) -> Address {
        addr
    }

    pub fn store(env: Env, addr: Address) {
        env.storage().persistent().set(&addr, &1u32);
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::{Address as _, MuxedAddress as _};
    use soroban_sdk::{Address, Env, MuxedAddress};

    #[test]
    fn accepts_account_and_contract_addresses() {
        let env = Env::default();
        let contract = env.register(PlainTake, ());
        let client = PlainTakeClient::new(&env, &contract);
        let account = Address::generate(&env);
        assert_eq!(client.take(&account), account);
        assert_eq!(client.take(&contract), contract);
    }

    #[test]
    fn rejects_a_muxed_contract_address() {
        let env = Env::default();
        let contract = env.register(PlainTake, ());
        let muxed = MuxedAddress::new(&contract, 7);
        let result = env.try_invoke_contract::<Address, soroban_sdk::InvokeError>(
            &contract,
            &soroban_sdk::Symbol::new(&env, "take"),
            soroban_sdk::vec![&env, muxed.to_val()],
        );
        assert!(result.is_err());
    }

    #[test]
    fn rejects_a_muxed_account_address() {
        let env = Env::default();
        let contract = env.register(PlainTake, ());
        let account = Address::generate(&env);
        let muxed = MuxedAddress::new(&account, 7);
        let result = env.try_invoke_contract::<Address, soroban_sdk::InvokeError>(
            &contract,
            &soroban_sdk::Symbol::new(&env, "take"),
            soroban_sdk::vec![&env, muxed.to_val()],
        );
        assert!(result.is_err());
    }
}
