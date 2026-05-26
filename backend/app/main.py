import asyncio
import logging
from typing import Dict, Any, Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .simulation.engine import SimulationEngine

# Initialize logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("GenesisApp")

app = FastAPI(
    title="GENESIS-Ω Engine API",
    description="The distributed cognitive server and simulation coordinate center for AGI evolution.",
    version="1.0.0"
)

# Enable CORS for Next.js frontend calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global simulation instances
sim_engine = SimulationEngine()
sim_running = True
sim_interval = 2.0  # seconds per simulation epoch tick

# Connection manager for broadcasting live WebSockets updates
class TelemetryHub:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        logger.info(f"Telemetry socket connected. Active channels: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"Telemetry socket disconnected. Active channels: {len(self.active_connections)}")

    async def broadcast(self, message: Dict[str, Any]):
        if not self.active_connections:
            return
        # Create send tasks to broadcast concurrently
        disconnected = set()
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.add(connection)
                
        for connection in disconnected:
            self.disconnect(connection)

telemetry_hub = TelemetryHub()

# Background task driving the epoch ticks
async def simulation_loop():
    global sim_running, sim_interval
    while True:
        try:
            if sim_running:
                sim_engine.step()
                # Broadcast the new civilization state to all sockets
                await telemetry_hub.broadcast(sim_engine.get_serialization_data())
        except Exception as e:
            logger.error(f"Error inside simulation tick loop: {e}", exc_info=True)
        await asyncio.sleep(sim_interval)

@app.on_event("startup")
async def startup_event():
    # Start the simulation ticker thread task
    asyncio.create_task(simulation_loop())
    logger.info("Genesis Simulation tick worker started.")

# HTTP API Models
class ControlRequest(BaseModel):
    action: str  # "pause" | "resume" | "step" | "anomaly"
    speed: Optional[float] = None  # Delay in seconds [0.5, 1.0, 2.0, 5.0]

class ExperimentRequest(BaseModel):
    hypothesis_id: str

@app.get("/api/sim/stats")
def get_stats():
    """Retrieve full civilization metrics snapshot."""
    return sim_engine.get_serialization_data()

@app.post("/api/sim/control")
async def control_sim(req: ControlRequest):
    """Admin endpoint to alter simulation parameters and execute commands."""
    global sim_running, sim_interval
    
    action = req.action.lower()
    if action == "pause":
        sim_running = False
        sim_engine.log_event("⏸️ System Operator paused the civilization clock.")
    elif action == "resume":
        sim_running = True
        sim_engine.log_event("▶️ System Operator resumed the civilization clock.")
    elif action == "step":
        # Force a single manual tick
        sim_engine.step()
        await telemetry_hub.broadcast(sim_engine.get_serialization_data())
        sim_engine.log_event("⏭️ Manual epoch tick triggered by System Operator.")
    elif action == "anomaly":
        # Force inject anomaly
        sim_engine._evaluate_anomalies()
        await telemetry_hub.broadcast(sim_engine.get_serialization_data())
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported action: {req.action}")
        
    if req.speed is not None:
        sim_interval = max(0.2, min(req.speed, 10.0))
        sim_engine.log_event(f"⚙️ Simulation epoch cycle adjusted to {sim_interval}s.")
        
    return {
        "status": "Success",
        "running": sim_running,
        "interval": sim_interval,
        "state": sim_engine.get_serialization_data()
    }

@app.post("/api/sim/experiment")
async def run_experiment(req: ExperimentRequest):
    """Command the Lab to test a Scientist's hypothesis."""
    res = sim_engine.run_experiment(req.hypothesis_id)
    if res.get("status") == "Error":
        raise HTTPException(status_code=404, detail=res.get("message"))
    
    # Broadcast the immediate update
    await telemetry_hub.broadcast(sim_engine.get_serialization_data())
    return res

# WebSocket interface
@app.websocket("/api/ws/telemetry")
async def ws_telemetry(websocket: WebSocket):
    await telemetry_hub.connect(websocket)
    # Send initial state instantly
    try:
        await websocket.send_json(sim_engine.get_serialization_data())
        while True:
            # Keep socket alive and receive any client triggers
            data = await websocket.receive_text()
            # Echo or process client requests if needed
    except WebSocketDisconnect:
        telemetry_hub.disconnect(websocket)
    except Exception as e:
        logger.error(f"Error in websocket telemetry handler: {e}")
        telemetry_hub.disconnect(websocket)
