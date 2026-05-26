from typing import Dict, Any, List

class Sector:
    def __init__(self, name: str, x: int, y: int, primary_resource: str, description: str):
        self.name = name
        self.x = x
        self.y = y
        self.primary_resource = primary_resource
        self.description = description
        
        # Local sector state metrics
        self.integrity = 100.0  # Structural health percentage [0-100]
        self.energy_yield = 50.0  # Local energy output capacity
        self.compute_rate = 1.0  # Compute rate scalar multiplier
        self.active_agents_count = 0

    def harvest_resources(self) -> Dict[str, float]:
        """Calculates resource extraction rates based on sector health/integrity."""
        multiplier = self.integrity / 100.0
        return {
            "energy": round(self.energy_yield * multiplier * 0.1, 2),
            "compute": round(self.compute_rate * multiplier * 0.5, 2)
        }

class SimulationWorld:
    def __init__(self):
        # 2D Grid map sectors
        self.sectors: Dict[str, Sector] = {
            "Central Core": Sector(
                "Central Core", 50, 50, "Governance Credits",
                "The mechanical coordinate engine and seat of the machine assembly."
            ),
            "Compute Grid Matrix": Sector(
                "Compute Grid Matrix", 20, 80, "Raw Compute Cycles",
                "A massive processing grid consisting of high-density synthetic registers."
            ),
            "Research Lab Beta": Sector(
                "Research Lab Beta", 80, 20, "Scientific Hypotheses",
                "An experimental clean-room containing quantum state processors."
            ),
            "Memory Spires": Sector(
                "Memory Spires", 20, 20, "Historical Episodic Packets",
                "Tectonic towers of crystallized silica caching past epoch snapshots."
            ),
            "Algorithmic Exchange": Sector(
                "Algorithmic Exchange", 80, 80, "Market Transactions",
                "The ultra-fast arbitrage exchange where computational assets are traded."
            ),
            "Neural Frontier": Sector(
                "Neural Frontier", 50, 95, "Anomalous Datasets",
                "The wild bounds where raw data structures merge with evolutionary algorithms."
            ),
            "Solar Grid Array": Sector(
                "Solar Grid Array", 50, 5, "Renewable Eco-Energy",
                "Wide-spectrum collectors capturing external thermal and photon arrays."
            )
        }
        
        # Grid connections (for pathfinding / visualization links)
        self.connections = [
            ("Central Core", "Compute Grid Matrix"),
            ("Central Core", "Research Lab Beta"),
            ("Central Core", "Memory Spires"),
            ("Central Core", "Algorithmic Exchange"),
            ("Central Core", "Neural Frontier"),
            ("Central Core", "Solar Grid Array"),
            ("Compute Grid Matrix", "Memory Spires"),
            ("Research Lab Beta", "Algorithmic Exchange"),
            ("Neural Frontier", "Compute Grid Matrix"),
            ("Solar Grid Array", "Research Lab Beta")
        ]

    def get_sector_coordinates(self, sector_name: str) -> Dict[str, int]:
        """Helper to lookup grid placement of specific sectors."""
        sector = self.sectors.get(sector_name)
        if sector:
            return {"x": sector.x, "y": sector.y}
        return {"x": 50, "y": 50}

    def get_serialization_data(self) -> List[Dict[str, Any]]:
        """Format sectors data for streaming clients."""
        return [
            {
                "name": name,
                "x": sec.x,
                "y": sec.y,
                "primary_resource": sec.primary_resource,
                "description": sec.description,
                "integrity": round(sec.integrity, 1),
                "energy_yield": round(sec.energy_yield, 1),
                "compute_rate": round(sec.compute_rate, 2),
                "active_agents": sec.active_agents_count
            }
            for name, sec in self.sectors.items()
        ]
