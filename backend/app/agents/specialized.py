import random
from typing import Dict, Any, List, Optional
from .base import CognitiveAgent, AgentRole, AgentState

class ScientistAgent(CognitiveAgent):
    def __init__(self, name: str, traits: Optional[Any] = None):
        super().__init__(name, AgentRole.SCIENTIST, traits)
        self.scientific_focus = random.choice([
            "Quantum Scaling Optimization",
            "Cognitive Entropy Reduction",
            "Distributed Consensus Speed",
            "Recursive Compiler Efficiency",
            "Adaptive Gradient Topologies"
        ])
        self.hypotheses_count = 0

    def generate_hypothesis(self, epoch: int) -> Dict[str, Any]:
        """Formulates a research hypothesis to be tested in the Lab."""
        self.hypotheses_count += 1
        theories = [
            f"Scaling coefficient optimization within the Core increases floating-point performance.",
            f"Reducing consensus overhead at Spires prevents cognitive sync bottlenecks.",
            f"Dynamic resource re-allocations during sector spikes stabilizes local energy grids.",
            f"Synthesizing memory compressed tensors avoids storage density failure bounds.",
            f"Mutating neural routing vectors inside uncharted boundaries yields anomalous speed multipliers."
        ]
        theory = random.choice(theories)
        hypothesis = {
            "id": f"HYP-{self.id}-{self.hypotheses_count}",
            "author": self.name,
            "topic": self.scientific_focus,
            "premise": theory,
            "complexity": round(random.uniform(0.4, 0.9), 2),
            "estimated_impact": round(random.uniform(0.1, 0.4), 2),
            "epoch": epoch,
            "status": "Hypothesis generated"
        }
        self.add_memory(epoch, f"Generated hypothesis: {hypothesis['id']} on {self.scientific_focus}", 0.7)
        return hypothesis


class EngineerAgent(CognitiveAgent):
    def __init__(self, name: str, traits: Optional[Any] = None):
        super().__init__(name, AgentRole.ENGINEER, traits)
        self.tools_created = 0
        self.infrastructure_repaired = 0

    def maintain_infrastructure(self, epoch: int, active_anomalies: List[Dict[str, Any]]) -> Optional[str]:
        """Attempts to resolve world simulation anomalies, raising compute integrity."""
        if not active_anomalies:
            # Optimize local infrastructure
            self.accumulated_work += self.traits.intelligence * 1.5
            self.energy -= 4.0
            if self.accumulated_work >= 10.0:
                self.accumulated_work = 0.0
                self.tools_created += 1
                self.add_memory(epoch, f"Engineered system patch v{self.tools_created} at {self.current_sector}", 0.6)
                return f"Patch applied to {self.current_sector}."
            return None
        
        # Address top priority anomaly
        target_anomaly = active_anomalies[0]
        # Calculate fix probability using intelligence & traits
        fix_power = self.traits.intelligence * random.uniform(0.8, 1.2)
        self.energy -= 8.0
        if fix_power > 0.5:
            self.infrastructure_repaired += 1
            self.add_memory(epoch, f"Resolved system anomaly: {target_anomaly['name']} in {target_anomaly['sector']}", 0.8)
            return target_anomaly["id"]
        
        return None


class GovernanceAgent(CognitiveAgent):
    def __init__(self, name: str, traits: Optional[Any] = None):
        super().__init__(name, AgentRole.GOVERNANCE, traits)
        self.proposals_sponsored = 0

    def draft_proposal(self, epoch: int, world_stability: float) -> Dict[str, Any]:
        """Proposes constitutional directives if world parameters fluctuate."""
        self.proposals_sponsored += 1
        directives = [
            ("Sovereign Resource Cap", "Enforce 20% credit distribution taxes to prevent economic hoarding."),
            ("Scientific Funding Mandate", "Direct 40% of grid compute yields exclusively to Laboratory research."),
            ("Colloquial Memory Pruning", "Curators must compress all epoch logs older than 50 ticks to save storage."),
            ("Boundary Restriction Protocols", "Restrict explorer activities when world sector anomalies exceed 0.7."),
            ("Infrastructure Restoration Priority", "Force engineer agents to prioritize grid repairs over raw code optimization.")
        ]
        title, detail = random.choice(directives)
        proposal = {
            "id": f"GOV-{self.id}-{self.proposals_sponsored}",
            "sponsor": self.name,
            "title": title,
            "detail": detail,
            "vote_yay": 0,
            "vote_nay": 0,
            "epoch": epoch,
            "status": "Voting Active"
        }
        self.add_memory(epoch, f"Proposed Directive: {title} ({proposal['id']})", 0.9)
        return proposal


class EconomicAgent(CognitiveAgent):
    def __init__(self, name: str, traits: Optional[Any] = None):
        super().__init__(name, AgentRole.ECONOMIC, traits)
        self.transactions_completed = 0

    def execute_arbitrage(self, epoch: int, market_prices: Dict[str, float]) -> Optional[Dict[str, Any]]:
        """Conducts algorithmic asset trading based on market indicators."""
        energy_price = market_prices.get("energy", 1.0)
        compute_price = market_prices.get("compute", 1.0)
        
        # Decide transaction strategy
        trade = None
        self.energy -= 3.0
        
        if self.energy < 30.0 and self.compute_credits > 10.0:
            # Need to buy energy using compute credits
            units_to_buy = random.uniform(5.0, 15.0)
            cost = units_to_buy * energy_price
            if self.compute_credits >= cost:
                self.compute_credits -= cost
                self.energy += units_to_buy
                self.transactions_completed += 1
                trade = {
                    "buyer": self.name,
                    "action": "Buy Energy",
                    "amount": round(units_to_buy, 1),
                    "cost": round(cost, 1),
                    "sector": self.current_sector
                }
        elif self.energy > 80.0 and self.compute_credits < 20.0:
            # Sell excess energy for compute credits
            units_to_sell = random.uniform(5.0, 15.0)
            earnings = units_to_sell * compute_price
            self.energy -= units_to_sell
            self.compute_credits += earnings
            self.transactions_completed += 1
            trade = {
                "seller": self.name,
                "action": "Sell Energy",
                "amount": round(units_to_sell, 1),
                "earnings": round(earnings, 1),
                "sector": self.current_sector
            }
            
        if trade:
            self.add_memory(epoch, f"Completed trade arbitrage: {trade['action']} at {self.current_sector}", 0.6)
            
        return trade
