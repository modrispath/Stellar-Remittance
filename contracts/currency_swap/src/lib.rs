#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, token, Address, Env, Symbol};

#[contracttype]
pub enum DataKey {
    Admin,
    Rate(Symbol, Symbol), // (from_asset_symbol, to_asset_symbol) -> rate * 1e7
}

#[contract]
pub struct CurrencySwapContract;

#[contractimpl]
impl CurrencySwapContract {
    pub fn initialize(env: Env, admin: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Set exchange rate: 1 from_asset = rate/1e7 to_asset
    pub fn set_rate(env: Env, from: Symbol, to: Symbol, rate: i128) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
        env.storage().instance().set(&DataKey::Rate(from, to), &rate);
    }

    /// Swap from_token to to_token using stored rate
    pub fn swap(
        env: Env,
        sender: Address,
        from_token: Address,
        to_token: Address,
        from_symbol: Symbol,
        to_symbol: Symbol,
        amount: i128,
        min_out: i128,
    ) -> i128 {
        sender.require_auth();

        let rate: i128 = env
            .storage()
            .instance()
            .get(&DataKey::Rate(from_symbol, to_symbol))
            .expect("Rate not set");

        let out_amount = (amount * rate) / 10_000_000;
        assert!(out_amount >= min_out, "Slippage exceeded");

        let from_client = token::Client::new(&env, &from_token);
        let to_client = token::Client::new(&env, &to_token);

        from_client.transfer(&sender, &env.current_contract_address(), &amount);
        to_client.transfer(&env.current_contract_address(), &sender, &out_amount);

        out_amount
    }

    pub fn get_rate(env: Env, from: Symbol, to: Symbol) -> i128 {
        env.storage()
            .instance()
            .get(&DataKey::Rate(from, to))
            .unwrap_or(0)
    }
}
