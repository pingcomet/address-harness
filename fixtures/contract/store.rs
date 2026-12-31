// Contract author stores the muxed argument itself.
// CAP-84 forbids a W address in a storage key.
pub fn store(env: Env, addr: MuxedAddress) {
    env.storage().persistent().set(&addr, &1u32);
}
