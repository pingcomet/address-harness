// Contract stores the base address. The mux id stays off the storage key.
pub fn store(env: Env, addr: MuxedAddress) {
    env.storage().persistent().set(&addr.address(), &1u32);
}
