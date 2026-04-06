#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, token, Address, Env, Symbol};

#[contracttype]
#[derive(Clone)]
pub struct EscrowData {
    pub sender: Address,
    pub recipient: Address,
    pub token: Address,
    pub amount: i128,
    pub released: bool,
}

#[contracttype]
pub enum DataKey {
    Escrow(u64),
    Counter,
}

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {
    /// Create an escrow — sender deposits funds held until release
    pub fn create(
        env: Env,
        sender: Address,
        recipient: Address,
        token: Address,
        amount: i128,
    ) -> u64 {
        sender.require_auth();

        let id: u64 = env.storage().instance().get(&DataKey::Counter).unwrap_or(0) + 1;
        env.storage().instance().set(&DataKey::Counter, &id);

        // Transfer tokens from sender to this contract
        let client = token::Client::new(&env, &token);
        client.transfer(&sender, &env.current_contract_address(), &amount);

        let escrow = EscrowData {
            sender: sender.clone(),
            recipient,
            token,
            amount,
            released: false,
        };

        env.storage().persistent().set(&DataKey::Escrow(id), &escrow);
        env.events().publish((Symbol::new(&env, "escrow_created"),), (id, sender, amount));

        id
    }

    /// Release funds to recipient — only sender can release
    pub fn release(env: Env, escrow_id: u64) {
        let mut escrow: EscrowData = env
            .storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id))
            .expect("Escrow not found");

        escrow.sender.require_auth();
        assert!(!escrow.released, "Already released");

        let client = token::Client::new(&env, &escrow.token);
        client.transfer(&env.current_contract_address(), &escrow.recipient, &escrow.amount);

        escrow.released = true;
        env.storage().persistent().set(&DataKey::Escrow(escrow_id), &escrow);
        env.events().publish((Symbol::new(&env, "escrow_released"),), escrow_id);
    }

    /// Refund to sender — only sender can refund
    pub fn refund(env: Env, escrow_id: u64) {
        let mut escrow: EscrowData = env
            .storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id))
            .expect("Escrow not found");

        escrow.sender.require_auth();
        assert!(!escrow.released, "Already released");

        let client = token::Client::new(&env, &escrow.token);
        client.transfer(&env.current_contract_address(), &escrow.sender, &escrow.amount);

        escrow.released = true;
        env.storage().persistent().set(&DataKey::Escrow(escrow_id), &escrow);
    }

    pub fn get_escrow(env: Env, escrow_id: u64) -> EscrowData {
        env.storage()
            .persistent()
            .get(&DataKey::Escrow(escrow_id))
            .expect("Escrow not found")
    }
}
