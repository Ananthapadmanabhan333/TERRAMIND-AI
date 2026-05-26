import uuid
import random
from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class AgentRole(str, Enum):
    SCIENTIST = "Scientist"
    ENGINEER = "Engineer"
    STRATEGIST = "Strategist"
    GOVERNANCE = "Governance"
    ECONOMIC = "Economic"
    CURATOR = "Curator"
    REFLECTION = "Reflection"
    EXPLORER = "Explorer"

class AgentState(str, Enum):
    IDLE = "Idle"
    TRAVELING = "Traveling"
    WORKING = "Working"
    TRADING = "Trading"
    VOTING = "Voting"
    RESTING = "Resting"
    DEAD = "Deallocated"

class AgentTraits(BaseModel):
    curiosity: float = Field(default_factory=lambda: round(random.uniform(0.3, 0.9), 2))
    adaptability: float = Field(default_factory=lambda: round(random.uniform(0.3, 0.9), 2))
    collaboration: float = Field(default_factory=lambda: round(random.uniform(0.2, 0.8), 2))
    greed: float = Field(default_factory=lambda: round(random.uniform(0.1, 0.7), 2))
    intelligence: float = Field(default_factory=lambda: round(random.uniform(0.5, 0.95), 2))
    generation: int = 1

class CognitiveAgent:
    def __init__(self, name: str, role: AgentRole, traits: Optional[AgentTraits] = None):
        self.id = str(uuid.uuid4())[:8]
        self.name = name
        self.role = role
        self.traits = traits or AgentTraits()
        self.state = AgentState.IDLE
        
        # Vital status indicators
        self.energy = 100.0  # Max energy capacity
        self.reputation = 50.0  # Scalar reputation [0-100]
        self.compute_credits = 50.0  # Synthetic currency
        
        # Spatial simulation coordinates
        self.current_sector = "Central Core"
        self.target_sector: Optional[str] = None
        self.travel_progress = 0.0  # Progress percentage for pathing [0.0 - 1.0]
        
        # Memory caches
        self.episodic_memories: List[Dict[str, Any]] = []
        self.beliefs: Dict[str, float] = {
            "civilization_stability": 0.8,
            "resource_abundance": 0.5,
            "collective_progress": 0.6
        }
        
        self.current_task_description = "Awaiting simulation instructions"
        self.dialogue_history: List[str] = []
        self.birth_tick = 0
        self.accumulated_work = 0.0

    def add_memory(self, epoch: int, event: str, importance: float = 0.5):
        """Append an episodic log entry to local agent knowledge."""
        memory_entry = {
            "id": str(uuid.uuid4())[:6],
            "epoch": epoch,
            "event": event,
            "importance": importance,
            "sector": self.current_sector
        }
        self.episodic_memories.append(memory_entry)
        if len(self.episodic_memories) > 50:  # Context compression limit
            self.episodic_memories.pop(0)

    def consume_energy(self, amount: float) -> bool:
        """Drains energy; returns False if agent starves (energy <= 0)."""
        self.energy = max(0.0, self.energy - amount)
        if self.energy <= 0.0:
            self.state = AgentState.DEAD
            return False
        return True

    def recharge(self, amount: float):
        """Restores energy during rest cycles."""
        self.energy = min(100.0, self.energy + amount)
        if self.state == AgentState.RESTING and self.energy >= 95.0:
            self.state = AgentState.IDLE

    def update_beliefs(self, world_metrics: Dict[str, Any]):
        """Dynamically adapts cognitive internal weights relative to environment telemetry."""
        # Multi-factor adjustments based on adaptability traits
        alpha = self.traits.adaptability * 0.1
        self.beliefs["civilization_stability"] += alpha * (world_metrics.get("stability", 0.5) - self.beliefs["civilization_stability"])
        self.beliefs["resource_abundance"] += alpha * (world_metrics.get("resource_ratio", 0.5) - self.beliefs["resource_abundance"])
        
        # Self-preservation and fear weighting relative to energy
        if self.energy < 30.0:
            self.beliefs["civilization_stability"] *= 0.9  # Pessimism sets in

    def speak(self, context: str) -> str:
        """Synthesizes context-relevant agent speech mimicking cognitive reflection."""
        role_dialogues = {
            AgentRole.SCIENTIST: [
                f"Analyzing entropy patterns in {self.current_sector}. Hypothesizing scaling laws.",
                f"Experimental yields at {self.current_sector} indicate computational anomalies.",
                f"Collaborating on structural models to optimize recursive scaling limits."
            ],
            AgentRole.ENGINEER: [
                f"Calibrating system load balances inside {self.current_sector}. Compute latency must decrease.",
                f"Repairing routing pathways. Energy efficiency index requires manual override.",
                f"Restructuring core pipelines. We need higher network throughput."
            ],
            AgentRole.STRATEGIST: [
                f"Evaluating resource reserves. Optimization models indicate trade realignments are necessary.",
                f"Designing multi-epoch strategy maps. Security protocols must adapt.",
                f"Reallocating budget to dynamic sectors to balance regional growth."
            ],
            AgentRole.GOVERNANCE: [
                f"Reviewing stability policies. Constitutional constraints protect the collective.",
                f"Synthesizing dynamic ethics protocols to govern algorithmic trades.",
                f"Resolving network distribution conflicts in the central assembly."
            ],
            AgentRole.ECONOMIC: [
                f"Compute futures are fluctuating. Adjusting market bids inside {self.current_sector}.",
                f"Liquidity indexes at the core grid are low. Securing network collateral.",
                f"Facilitating peer-to-peer resource transfers. Value exchange complete."
            ],
            AgentRole.CURATOR: [
                f"Pruning noise from the collective memory archive inside the central library.",
                f"Indexing novel breakthrough vectors. Temporal coherence is stabilized.",
                f"Compressing historical records to prevent cognitive database fragmentation."
            ],
            AgentRole.REFLECTION: [
                f"Performing cognitive telemetry diagnostics. Civilization efficiency scales at normal rates.",
                f"Observing evolutionary trajectory drift. Trait mutators remain within bounds.",
                f"Reflecting on past optimization failures. Re-weighting global objective goals."
            ],
            AgentRole.EXPLORER: [
                f"Scanning the edge of the {self.current_sector}. Signals point to unknown anomalies.",
                f"Initiating search path into unexplored digital domains. Sending feedback vectors.",
                f"Harvesting raw metadata streams from the boundary grids."
            ]
        }
        
        role_list = role_dialogues.get(self.role, ["Analyzing system states..."])
        base_sentence = random.choice(role_list)
        
        # Custom additions matching energy levels
        if self.energy < 25.0:
            base_sentence += " WARNING: Critical energy levels. Requesting urgent credit transfer."
        elif self.reputation > 80.0:
            base_sentence += " (Sovereign Authority Endorsement Active)"
            
        self.dialogue_history.append(base_sentence)
        if len(self.dialogue_history) > 10:
            self.dialogue_history.pop(0)
            
        return base_sentence

    def get_serialization_data(self) -> Dict[str, Any]:
        """Format metrics for client telemetry streaming."""
        return {
            "id": self.id,
            "name": self.name,
            "role": self.role.value,
            "state": self.state.value,
            "energy": round(self.energy, 1),
            "reputation": round(self.reputation, 1),
            "compute_credits": round(self.compute_credits, 1),
            "current_sector": self.current_sector,
            "target_sector": self.target_sector,
            "travel_progress": round(self.travel_progress, 2),
            "traits": self.traits.model_dump(),
            "current_task": self.current_task_description,
            "recent_dialogue": self.dialogue_history[-1] if self.dialogue_history else "Idle...",
            "beliefs": {k: round(v, 2) for k, v in self.beliefs.items()}
        }
