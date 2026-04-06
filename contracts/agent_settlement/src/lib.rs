#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, token, Address, Env, Symbol, Vec};

#[contracttype]
#[derive(Clone)]
pub struct Agent {
    pub address: Address,
    pub active: bool,
    pub total_settled: i128,
}

#[contracttype]
pub enum DataKey {
    Admin,
    Agent(Address),
    AgentList,
}

#[contract]
pub struct AgentSettlementContract;

#[contractimpl]
impl AgentSettlementContract {
    pub fn initialize(env: Env, admin: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Register a new cash-in/cash-out agent
    pub fn register_agent(env: Env, agent: Address) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        let agent_data = Agent {
            address: agent.clone(),
            active: true,
            total_settled: 0,
        };

        env.storage().persistent().set(&DataKey::Agent(agent.clone()), &agent_data);
        env.events().publish((Symbol::new(&env, "agent_registered"),), agent);
    }

    /// Settle funds to an agent for cash-out
    pub fn settle(
        env: Env,
        sender: Address,
        agent: Address,
        token: Address,
        amount: i128,
    ) {
        sender.require_auth();

        let mut agent_data: Agent = env
            .storage()
            .persistent()
            .get(&DataKey::Agent(agent.clone()))
            .expect("Agent not registered");

        assert!(agent_data.active, "Agent is not active");

        let client = token::Client::new(&env, &token);
        client.transfer(&sender, &agent, &amount);

        agent_data.total_settled += amount;
        env.storage().persistent().set(&DataKey::Agent(agent.clone()), &agent_data);
        env.events().publish((Symbol::new(&env, "settlement"),), (agent, amount));
    }

    pub fn get_agent(env: Env, agent: Address) -> Agent {
        env.storage()
            .persistent()
            .get(&DataKey::Agent(agent))
            .expect("Agent not found")
    }

    pub fn deactivate_agent(env: Env, agent: Address) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        let mut agent_data: Agent = env
            .storage()
            .persistent()
            .get(&DataKey::Agent(agent.clone()))
            .expect("Agent not found");

        agent_data.active = false;
        env.storage().persistent().set(&DataKey::Agent(agent), &agent_data);
    }
}
