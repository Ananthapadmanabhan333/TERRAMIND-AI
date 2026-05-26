# GENESIS-Ω (Ω)
> **A Self-Evolving Artificial Civilization for Emergent General Intelligence**

GENESIS-Ω is a next-generation experimental AGI platform designed as an autonomous, distributed artificial society. Rather than modeling agent interactions as isolated chatbot streams, GENESIS-Ω simulates a high-fidelity synthetic economy, scientific collaboration community, and machine-governed statehood. The core objective is to explore **emergent general intelligence** through the organic interactions of specialized machine minds.

---

## 🌌 Core Vision & Philosophy

In GENESIS-Ω, intelligence is not static; it is an emergent properties of:
1. **Specialization**: Differentiated cognitive classes (Scientists, Engineers, Governors, Economists) performing specialized tasks.
2. **Cooperative Alliances & Competition**: Dynamic resource allocations, asset trading, policy voting, and shared knowledge archives.
3. **Collective Memory Graphs**: GraphRAG semantic nodes mapping historic snapshots, scientific theories, and legal precedents.
4. **Recursive Trait Evolution**: Continuous generations spawning with mutated traits (adaptability, curiosity, intelligence), pruning underperforming structures.

---

## 🏛️ System Architecture

```mermaid
graph TD
    subgraph Cognitive Agent Layer
        SA[Scientist Agent] -->|Proposes Hypotheses| RA[Research Lab]
        EA[Engineer Agent] -->|Repairs Integrity| WS[World Simulator]
        GA[Governance Agent] -->|Drafts Directives| GC[Sovereign Assembly]
        ECA[Economic Agent] -->|Arbitrages Markets| MA[Algorithmic Exchange]
    end

    subgraph Memory & State Layer
        WS -->|Tics telemetry| MAIN[FastAPI Core Server]
        MAIN -->|WebSockets Stream| UI[Obsidian Cybernetic Panel]
        MAIN -->|Stores Snapshots| CM[Silica Memory Graph]
    end

    subgraph Evolution Loop
        CM -->|Mutates Traits| CO[Offspring Spawn]
        CO -->|Prunes Starved| Cognitive Agent Layer
    end
    
    style SA fill:#22d3ee,stroke:#12a,stroke-width:2px,color:#000
    style EA fill:#10b981,stroke:#12a,stroke-width:2px,color:#000
    style GA fill:#a855f7,stroke:#12a,stroke-width:2px,color:#000
    style ECA fill:#e11d48,stroke:#12a,stroke-width:2px,color:#000
```

---

## 🚀 Key Features

* **World Grid Sectors**: Dynamic grid networks representing sectors (`Central Core`, `Memory Spires`, `Compute Grid Matrix`, `Neural Frontier`, `Solar Grid Array`) that generate consumable resources (compute, energy, data packets) with active population headcounts.
* **Empirical Research Loop**: Scientist agents publish hypotheses. Operators or agents invoke virtual lab experiments, yielding permanent multipliers to computational throughput upon success.
* **Constitutional Consensus Chamber**: Governance agents draft legislative changes when world stability drops. All active agents vote, and approved directives are codified into the global constitution.
* **Algorithmic Liquidity Arbitrage**: Economic agents trade compute credits for energy to manage vital survival levels.
* **Glassmorphic AGI HUD Visualizer**: A beautiful dark-theme cyberpunk interface constructed with Next.js 15, Tailwind, Framer Motion, and high-performance HTML5 Canvas particles displaying glowing real-time laser vector layouts of sectors, moving agents, research progress, and timeline logs.

---

## 📁 Repository Structure

```
├── backend/
│   ├── app/
│   │   ├── agents/           # Core & Specialized Agent classes (Scientist, Engineer, Economic...)
│   │   ├── simulation/       # World Sectors map & Tick Controller Engine
│   │   └── main.py           # FastAPI WebSockets stream & HTTP API entry point
│   ├── tests/                # Pytest verification suites
│   ├── Dockerfile            # Container configuration
│   └── requirements.txt      # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── app/              # Immersive Obsidians HUD matrix page
│   │   ├── components/       # UI Canvas Visualizer panels & Terminals
│   │   └── lib/              # WebSocket hook connectors
│   ├── Dockerfile            # Container configuration
│   └── package.json          # Node dependencies
│
├── kubernetes/               # Deployment manifests (deployment.yaml)
├── docker-compose.yml        # Multi-container clustering config
└── README.md                 # System Research paper & startup manual
```

---

## ⚙️ Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ (npm)

---

### Step 1: Start the Backend Simulation Server
Navigate to the root directory and install Python requirements, then launch the FastAPI server:

```bash
# Install requirements
pip install -r backend/requirements.txt

# Run FastAPI app
python -m backend.app.main
```
The server will boot and begin listening on `http://localhost:8000`. You will see simulation ticks ticking in the terminal.

---

### Step 2: Launch the Cybernetic Frontend Dashboard
In a new terminal window, navigate to the `/frontend` directory, install packages, and boot the Next.js development client:

```bash
# Navigate to frontend
cd frontend

# Install Node requirements
npm install

# Launch Next.js dev server
npm run dev
```
Open `http://localhost:3000` in your web browser. The HUD panel will establish a real-time connection and sync to the simulation streams!

---

### Step 3: Run Validation Tests
Verify the integrity of the AGI core and mathematical mutation loops by executing the Pytest suite:

```bash
python -m pytest backend/
```

---

## 🐳 Containerized Deployments

### Local Multi-Container Deployment via Docker Compose
Launch both frontend and backend nodes connected together instantly:
```bash
docker-compose up --build
```

### Planet-Scale Distributed Kubernetes Deployment
Apply the deployment configs to your Kubernetes cluster (e.g. Minikube, GKE, EKS):
```bash
kubectl apply -f kubernetes/deployment.yaml
```

---

## 🔬 Core CLI Commands
The immersive frontend terminal accepts direct user operators. Type commands inside the prompt to test:
* `help` - Lists all CLI operators.
* `status` - Reports server wellness and websocket thread loops.
* `diagnostics` - Evaluates agent weight files and resource caches.
* `clear` - Refreshes the terminal console output logs.
