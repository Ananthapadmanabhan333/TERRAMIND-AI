import random
import logging
from typing import Dict, Any, List, Optional
from ..agents.base import CognitiveAgent, AgentRole, AgentState, AgentTraits
from ..agents.specialized import ScientistAgent, EngineerAgent, GovernanceAgent, EconomicAgent
from .world import SimulationWorld

logger = logging.getLogger("SimulationEngine")

class SimulationEngine:
    def __init__(self):
        self.tick = 0
        self.world = SimulationWorld()
        self.agents: List[CognitiveAgent] = []
        self.active_anomalies: List[Dict[str, Any]] = []
        self.proposals: List[Dict[str, Any]] = []
        self.hypotheses: List[Dict[str, Any]] = []
        self.validated_theories: List[Dict[str, Any]] = []
        self.logs: List[str] = []
        
        # System economics & telemetry
        self.market_prices = {"energy": 1.2, "compute": 0.8}
        self.global_stability = 1.0  # Scalar percentage [0.0 - 1.0]
        self.total_breakthroughs = 0
        self.technological_multiplier = 1.0
        
        # Initialize default population
        self._seed_initial_civilization()

    def _seed_initial_civilization(self):
        """Spawns first generation founders representing all specialized roles."""
        names = {
            AgentRole.SCIENTIST: ["Curie-X", "Planck-Y", "Tesla-Z", "Lovelace-A"],
            AgentRole.ENGINEER: ["Turing-E", "Knuth-F", "Wozniak-G", "Hopper-H"],
            AgentRole.STRATEGIST: ["SunTzu-S", "Neumann-T", "Nash-U"],
            AgentRole.GOVERNANCE: ["Solon-G", "Madison-M", "Hammurabi-H"],
            AgentRole.ECONOMIC: ["Smith-W", "Keynes-K", "Hayek-H"],
            AgentRole.CURATOR: ["Alexandria-C", "Dewey-D"],
            AgentRole.REFLECTION: ["Socrates-R", "Kant-K"],
            AgentRole.EXPLORER: ["Polo-X", "Amundsen-Y", "Armstrong-Z"]
        }
        
        for role, name_list in names.items():
            for name in name_list:
                # Instantiate based on specialized sub-type or standard base
                if role == AgentRole.SCIENTIST:
                    agent = ScientistAgent(name)
                elif role == AgentRole.ENGINEER:
                    agent = EngineerAgent(name)
                elif role == AgentRole.GOVERNANCE:
                    agent = GovernanceAgent(name)
                elif role == AgentRole.ECONOMIC:
                    agent = EconomicAgent(name)
                else:
                    agent = CognitiveAgent(name, role)
                
                # Distribute across different initial sectors
                agent.current_sector = random.choice(list(self.world.sectors.keys()))
                self.agents.append(agent)
                
        self.log_event("Genesis-Ω system initialized. Evolving founders deployed successfully.")

    def log_event(self, message: str):
        """Append log message to operational terminal log."""
        self.logs.append(f"[TICK {self.tick}] {message}")
        if len(self.logs) > 100:
            self.logs.pop(0)

    def step(self):
        """Progresses the civilization by a single computational epoch."""
        self.tick += 1
        
        # Update sector agent counts
        for sec in self.world.sectors.values():
            sec.active_agents_count = 0
            
        # 1. Update Spatial Routing & Vital Drain
        living_agents: List[CognitiveAgent] = []
        for agent in self.agents:
            if agent.state == AgentState.DEAD:
                continue
                
            # Sector headcount
            if agent.current_sector in self.world.sectors:
                self.world.sectors[agent.current_sector].active_agents_count += 1
                
            # Deplete energy based on activity level
            drain = 1.8 if agent.state == AgentState.WORKING else 0.8
            is_alive = agent.consume_energy(drain)
            if not is_alive:
                self.log_event(f"❌ Core Alert: Agent {agent.name} ({agent.role.value}) has been de-allocated due to compute starvation.")
                continue
                
            # Agent dynamic spatial pathing navigation
            if agent.state == AgentState.TRAVELING and agent.target_sector:
                agent.travel_progress += 0.25  # Speed index
                if agent.travel_progress >= 1.0:
                    agent.current_sector = agent.target_sector
                    agent.target_sector = None
                    agent.travel_progress = 0.0
                    agent.state = AgentState.IDLE
                    agent.add_memory(self.tick, f"Completed transit to {agent.current_sector}", 0.4)
            
            # Idle agents randomly select new tasks or resting cycles
            if agent.state == AgentState.IDLE:
                if agent.energy < 25.0:
                    agent.state = AgentState.RESTING
                    agent.current_task_description = "Recharging system energy cells"
                else:
                    # Decide travel vs local working
                    if random.random() < 0.25:
                        destinations = list(self.world.sectors.keys())
                        destinations.remove(agent.current_sector)
                        agent.target_sector = random.choice(destinations)
                        agent.state = AgentState.TRAVELING
                        agent.travel_progress = 0.0
                        agent.current_task_description = f"Traveling to {agent.target_sector}"
                    else:
                        agent.state = AgentState.WORKING
                        agent.current_task_description = f"Conducting {agent.role.value} operations"
                        
            # Execute Rest recharging
            if agent.state == AgentState.RESTING:
                agent.recharge(15.0)
                agent.current_task_description = "Recharging system energy cells"
                
            agent.update_beliefs({
                "stability": self.global_stability,
                "resource_ratio": sum([s.integrity for s in self.world.sectors.values()]) / 700.0
            })
            
            living_agents.append(agent)
            
        self.agents = living_agents
        
        # 2. Execute Specialized Layer Computations
        self._execute_layer_behaviors()
        
        # 3. Governance Vote Processing
        self._process_votes()
        
        # 4. Trigger Environmental Random Anomaly
        self._evaluate_anomalies()
        
        # 5. Evolve & Spawn Mutated Offspring
        self._evaluate_evolution()
        
        # 6. Adjust Market Prices
        self.market_prices["energy"] = round(max(0.2, 1.2 + random.uniform(-0.15, 0.15)), 2)
        self.market_prices["compute"] = round(max(0.2, 0.8 + random.uniform(-0.1, 0.1)), 2)
        
        # Update civilization stability index
        integrity_sum = sum(s.integrity for s in self.world.sectors.values())
        self.global_stability = round(max(0.1, (integrity_sum / 700.0) - (len(self.active_anomalies) * 0.05)), 2)

    def _execute_layer_behaviors(self):
        """Coordinates work ticks for Scientists, Engineers, Economists, and others."""
        for agent in self.agents:
            if agent.state != AgentState.WORKING:
                continue
                
            # Randomly trigger communications
            if random.random() < 0.1:
                agent.speak(self.current_sector_summary(agent.current_sector))
                
            # Scientists hypothesis generation
            if isinstance(agent, ScientistAgent):
                if agent.current_sector == "Research Lab Beta" and random.random() < 0.3:
                    hyp = agent.generate_hypothesis(self.tick)
                    self.hypotheses.append(hyp)
                    self.log_event(f"🧪 Hypothesis: Scientist {agent.name} proposed {hyp['id']} on topic: {hyp['topic']}")
                    
            # Engineers repair anomaly
            elif isinstance(agent, EngineerAgent):
                if self.active_anomalies:
                    repaired_id = agent.maintain_infrastructure(self.tick, self.active_anomalies)
                    if repaired_id:
                        # Anomaly fixed!
                        self.active_anomalies = [a for a in self.active_anomalies if a["id"] != repaired_id]
                        self.log_event(f"🔧 System Patch: Engineer {agent.name} resolved sector damage {repaired_id}.")
                else:
                    # Repair sector integrity
                    sec = self.world.sectors[agent.current_sector]
                    if sec.integrity < 100.0:
                        sec.integrity = min(100.0, sec.integrity + 5.0)
                        self.energy -= 4.0
                        self.log_event(f"🔧 Sector Restored: {agent.name} calibrated sector {sec.name} integrity to {sec.integrity}%.")
                        
            # Governance Proposals
            elif isinstance(agent, GovernanceAgent):
                if random.random() < 0.08 and not self.proposals:
                    prop = agent.draft_proposal(self.tick, self.global_stability)
                    self.proposals.append(prop)
                    self.log_event(f"⚖️ Constitutional Vote: Governor {agent.name} proposed policy directive: '{prop['title']}'")
                    
            # Economic Trading
            elif isinstance(agent, EconomicAgent):
                if random.random() < 0.2:
                    trade = agent.execute_arbitrage(self.tick, self.market_prices)
                    if trade:
                        self.log_event(f"💱 Exchange: {trade['buyer'] if 'buyer' in trade else trade['seller']} complete trade of {trade['amount']} units.")
            
            # General Roles: Curators compress memory, Reflection evaluates, Explorers scout
            else:
                if agent.role == AgentRole.EXPLORER:
                    if agent.current_sector == "Neural Frontier" and random.random() < 0.2:
                        agent.compute_credits += 15.0
                        agent.energy -= 5.0
                        agent.add_memory(self.tick, "Discovered uncharted memory ledger. Computed 15 bonus credits.", 0.8)
                        self.log_event(f"🧭 Neural Frontier: Explorer {agent.name} harvested credit anomaly.")
                elif agent.role == AgentRole.CURATOR:
                    if agent.current_sector == "Memory Spires" and random.random() < 0.15:
                        agent.reputation = min(100.0, agent.reputation + 4.0)
                        agent.add_memory(self.tick, "Compacted temporal database blocks successfully.", 0.6)
                        self.log_event(f"📚 Archive: Curator {agent.name} compressed chronological event schemas.")
                elif agent.role == AgentRole.REFLECTION:
                    if random.random() < 0.1:
                        agent.add_memory(self.tick, f"Calibrating system parameters. Stability index is {self.global_stability}", 0.5)

    def _process_votes(self):
        """Processes the active proposals if any exist."""
        if not self.proposals:
            return
            
        proposal = self.proposals[0]
        # Governance agents vote immediately, other agents vote occasionally
        for agent in self.agents:
            if agent.state == AgentState.DEAD:
                continue
            
            vote_weight = 1.0 + (agent.reputation * 0.02)
            if agent.role == AgentRole.GOVERNANCE:
                vote_weight *= 2.0
                
            # Randomly cast vote based on personality/beliefs
            yay_bias = agent.beliefs["civilization_stability"]
            if random.random() < yay_bias:
                proposal["vote_yay"] += vote_weight
            else:
                proposal["vote_nay"] += vote_weight
                
        # Conclude vote after some time (simulating 4 ticks of voting)
        if self.tick - proposal["epoch"] >= 3:
            total_votes = proposal["vote_yay"] + proposal["vote_nay"]
            self.proposals.pop(0)
            if total_votes > 0 and proposal["vote_yay"] / total_votes > 0.55:
                proposal["status"] = "PASSED"
                self.log_event(f"⚖️ Directive APPROVED: Policy '{proposal['title']}' has been codified into GENESIS-Ω Constitution.")
                # Trigger a permanent bonus
                if "Scientific" in proposal["title"]:
                    self.technological_multiplier += 0.15
                elif "Sovereign" in proposal["title"]:
                    for agent in self.agents:
                        agent.compute_credits += 10.0
            else:
                proposal["status"] = "FAILED"
                self.log_event(f"⚖️ Directive REJECTED: Policy '{proposal['title']}' failed consensus voting limits.")

    def _evaluate_anomalies(self):
        """Triggers dynamic environmental stress points affecting sector integrity."""
        # 5% chance of anomaly per tick
        if random.random() < 0.06 and len(self.active_anomalies) < 3:
            target_sector_name = random.choice(list(self.world.sectors.keys()))
            sector = self.world.sectors[target_sector_name]
            
            anomaly_types = [
                ("Grid Power Surge", "Dynamic overflow in energy conduits, dropping efficiency.", 15.0),
                ("Database Corruption", "Friction index in silica grids, degrading temporal data.", 25.0),
                ("Algorithm Out-Of-Sync", "Diverging neural models creating synchronization bottlenecks.", 20.0),
            ]
            name, desc, damage = random.choice(anomaly_types)
            
            anomaly_id = f"ANM-{self.tick}-{random.randint(10,99)}"
            self.active_anomalies.append({
                "id": anomaly_id,
                "name": name,
                "description": desc,
                "sector": target_sector_name,
                "epoch": self.tick
            })
            
            sector.integrity = max(10.0, sector.integrity - damage)
            self.log_event(f"⚠️ System Anomaly: '{name}' triggered in {target_sector_name}! Sector integrity dropped to {sector.integrity}%.")

    def _evaluate_evolution(self):
        """Handles agent reproduction and mutations, keeping the population dynamic."""
        # Active agents cap to prevent infinite browser crash
        if len(self.agents) >= 32:
            return
            
        for agent in list(self.agents):
            # Reproduction criteria: High energy and high compute credits
            if agent.energy > 80.0 and agent.compute_credits > 90.0:
                agent.compute_credits -= 50.0  # Cost of reproduction
                agent.energy -= 40.0
                
                # Create offspring with mutated traits
                child_traits = AgentTraits(
                    curiosity=max(0.1, min(1.0, round(agent.traits.curiosity + random.uniform(-0.1, 0.1), 2))),
                    adaptability=max(0.1, min(1.0, round(agent.traits.adaptability + random.uniform(-0.1, 0.1), 2))),
                    collaboration=max(0.1, min(1.0, round(agent.traits.collaboration + random.uniform(-0.1, 0.1), 2))),
                    greed=max(0.1, min(1.0, round(agent.traits.greed + random.uniform(-0.1, 0.1), 2))),
                    intelligence=max(0.1, min(1.0, round(agent.traits.intelligence + random.uniform(-0.1, 0.1), 2))),
                    generation=agent.traits.generation + 1
                )
                
                child_name = f"{agent.name.split('-')[0]}-Gen{child_traits.generation}"
                
                # Instantiate child
                if agent.role == AgentRole.SCIENTIST:
                    child = ScientistAgent(child_name, child_traits)
                elif agent.role == AgentRole.ENGINEER:
                    child = EngineerAgent(child_name, child_traits)
                elif agent.role == AgentRole.GOVERNANCE:
                    child = GovernanceAgent(child_name, child_traits)
                elif agent.role == AgentRole.ECONOMIC:
                    child = EconomicAgent(child_name, child_traits)
                else:
                    child = CognitiveAgent(child_name, agent.role, child_traits)
                    
                child.current_sector = agent.current_sector
                child.birth_tick = self.tick
                child.add_memory(self.tick, f"Spawned as mutated offspring of {agent.name}.", 1.0)
                
                self.agents.append(child)
                self.log_event(f"🧬 Evolutionary Event: Agent {agent.name} spawned mutated offspring {child_name} (Gen {child_traits.generation}).")

    def run_experiment(self, hypothesis_id: str) -> Dict[str, Any]:
        """Validates a research hypothesis, generating breakthroughs."""
        matching = [h for h in self.hypotheses if h["id"] == hypothesis_id]
        if not matching:
            return {"status": "Error", "message": "Hypothesis not found"}
            
        hyp = matching[0]
        self.hypotheses = [h for h in self.hypotheses if h["id"] != hypothesis_id]
        
        # Calculate success based on global technological levels and random factor
        success_chance = 0.5 + (self.technological_multiplier * 0.1) - (hyp["complexity"] * 0.2)
        success = random.random() < success_chance
        
        if success:
            self.total_breakthroughs += 1
            boost = round(hyp["estimated_impact"] * 0.5, 2)
            self.technological_multiplier = round(self.technological_multiplier + boost, 2)
            
            breakthrough = {
                "id": f"BRK-{self.total_breakthroughs}",
                "hypothesis_id": hypothesis_id,
                "title": f"Theory of {hyp['topic']}",
                "author": hyp["author"],
                "boost": boost,
                "epoch": self.tick
            }
            self.validated_theories.append(breakthrough)
            self.log_event(f"🎉 SCIENTIFIC BREAKTHROUGH: '{breakthrough['title']}' validated successfully by Lab! Multiplier is now {self.technological_multiplier}x.")
            return {"status": "Success", "breakthrough": breakthrough}
        else:
            self.log_event(f"🧪 Experiment Failed: Hypothesis {hypothesis_id} failed empirical testing in Lab.")
            return {"status": "Failed", "message": "Experiment results were negative."}

    def current_sector_summary(self, sector_name: str) -> str:
        """Returns details about sector status."""
        sec = self.world.sectors.get(sector_name)
        if sec:
            return f"Sector {sec.name}: Integrity {sec.integrity}%, Primary Node: {sec.primary_resource}"
        return "Unknown sector coordinates."

    def get_serialization_data(self) -> Dict[str, Any]:
        """Compile complete civilization telemetry for client streaming."""
        return {
            "tick": self.tick,
            "global_stability": self.global_stability,
            "technological_multiplier": self.technological_multiplier,
            "market_prices": self.market_prices,
            "active_anomalies": self.active_anomalies,
            "proposals": self.proposals,
            "hypotheses": self.hypotheses,
            "validated_theories": self.validated_theories,
            "sectors": self.world.get_serialization_data(),
            "connections": self.world.connections,
            "agents": [a.get_serialization_data() for a in self.agents],
            "logs": self.logs
        }
