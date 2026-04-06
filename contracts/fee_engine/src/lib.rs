#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, token, Address, Env};

/// Fee rate in basis points (30 = 0.3%)
const FEE_BPS: i128 = 30;
const BPS_DENOMINATOR: i128 = 10_000;

#[contracttype]
pub enum DataKey {
    Admin,
    Treasury,
}

#[contract]
pub struct FeeEngineContract;

#[contractimpl]
impl FeeEngineContract {
    pub fn initialize(env: Env, admin: Address, treasury: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Treasury, &treasury);
    }

    /// Deduct fee from amount and transfer net to recipient, fee to treasury
    pub fn process_payment(
        env: Env,
        sender: Address,
        recipient: Address,
        token: Address,
        amount: i128,
    ) -> i128 {
        sender.require_auth();

        let fee = (amount * FEE_BPS) / BPS_DENOMINATOR;
        let net = amount - fee;

        let client = token::Client::new(&env, &token);
        let treasury: Address = env.storage().instance().get(&DataKey::Treasury).unwrap();

        // Transfer net to recipient
        client.transfer(&sender, &recipient, &net);
        // Transfer fee to treasury
        if fee > 0 {
            client.transfer(&sender, &treasury, &fee);
        }

        net
    }

    /// Calculate fee for a given amount
    pub fn calculate_fee(_env: Env, amount: i128) -> i128 {
        (amount * FEE_BPS) / BPS_DENOMINATOR
    }
}
