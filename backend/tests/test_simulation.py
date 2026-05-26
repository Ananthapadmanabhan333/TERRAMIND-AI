import pytest
from backend.app.simulation.engine import SimulationEngine
from backend.app.agents.base import AgentRole, CognitiveAgent
from backend.app.agents.specialized import ScientistAgent, EngineerAgent

def test_engine_initialization():
    """Verify simulation engine seeds founder agents, sectors, and logs properly."""
    engine = SimulationEngine()
    assert engine.tick == 0
    assert len(engine.agents) > 10
    assert "Central Core" in engine.world.sectors
    assert len(engine.logs) > 0
    assert engine.technological_multiplier == 1.0

def test_engine_tick():
    """Verify executing simulation epochs drains energy and updates coordination states."""
    engine = SimulationEngine()
    initial_ticks = engine.tick
    
    # Tick simulation twice
    engine.step()
    engine.step()
    
    assert engine.tick == initial_ticks + 2
    # Confirm energy drain occurred on active agents
    for agent in engine.agents:
        assert agent.energy < 100.0 or agent.state == "Resting"

def test_hypothesis_experiments():
    """Verify scientist agents formulate hypotheses and validating yields technology compound boosts."""
    engine = SimulationEngine()
    scientist = ScientistAgent("Curie-Test")
    engine.agents.append(scientist)
    
    # Generate hypothesis
    hyp = scientist.generate_hypothesis(engine.tick)
    engine.hypotheses.append(hyp)
    
    # Perform experiment validation
    res = engine.run_experiment(hyp["id"])
    assert res["status"] in ["Success", "Failed"]
    
    if res["status"] == "Success":
        assert engine.technological_multiplier > 1.0
        assert len(engine.validated_theories) > 0
    else:
        assert engine.technological_multiplier == 1.0
        assert len(engine.validated_theories) == 0

def test_sector_harvesting():
    """Verify simulation sector resource extraction calculations adjust to integrity degradation."""
    engine = SimulationEngine()
    sector = engine.world.sectors["Compute Grid Matrix"]
    initial_yield = sector.harvest_resources()
    
    # Intentionally damage integrity
    sector.integrity = 50.0
    damaged_yield = sector.harvest_resources()
    
    assert damaged_yield["energy"] < initial_yield["energy"]
    assert damaged_yield["compute"] < initial_yield["compute"]
