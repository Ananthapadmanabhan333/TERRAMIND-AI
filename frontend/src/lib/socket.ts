import { useEffect, useState, useRef } from "react";

export interface SectorData {
  name: string;
  x: number;
  y: number;
  primary_resource: string;
  description: string;
  integrity: number;
  energy_yield: number;
  compute_rate: number;
  active_agents: number;
}

export interface AgentData {
  id: string;
  name: string;
  role: string;
  state: string;
  energy: number;
  reputation: number;
  compute_credits: number;
  current_sector: string;
  target_sector: string | null;
  travel_progress: number;
  traits: {
    curiosity: number;
    adaptability: number;
    collaboration: number;
    greed: number;
    intelligence: number;
    generation: number;
  };
  current_task: string;
  recent_dialogue: string;
  beliefs: Record<string, number>;
}

export interface CivilizationState {
  tick: number;
  global_stability: number;
  technological_multiplier: number;
  market_prices: { energy: number; compute: number };
  active_anomalies: Array<{
    id: string;
    name: string;
    description: string;
    sector: string;
    epoch: number;
  }>;
  proposals: Array<{
    id: string;
    sponsor: string;
    title: string;
    detail: string;
    vote_yay: number;
    vote_nay: number;
    epoch: number;
    status: string;
  }>;
  hypotheses: Array<{
    id: string;
    author: string;
    topic: string;
    premise: string;
    complexity: number;
    estimated_impact: number;
    epoch: number;
    status: string;
  }>;
  validated_theories: Array<{
    id: string;
    hypothesis_id: string;
    title: string;
    author: string;
    boost: number;
    epoch: number;
  }>;
  sectors: SectorData[];
  connections: [string, string][];
  agents: AgentData[];
  logs: string[];
}

export function useSimulationSocket(wsUrl: string = "ws://localhost:8000/api/ws/telemetry") {
  const [state, setState] = useState<CivilizationState | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    function connect() {
      console.log("Connecting to GENESIS-Ω Telemetry Hub at:", wsUrl);
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setConnected(true);
        console.log("Connected to GENESIS-Ω Telemetry Stream.");
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as CivilizationState;
          setState(payload);
        } catch (err) {
          console.error("Failed to parse telemetry socket payload:", err);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        console.log("Disconnected from GENESIS-Ω Telemetry Stream. Retrying...");
        socketRef.current = null;
        setTimeout(connect, 3000); // Auto reconnect in 3s
      };

      ws.onerror = (err) => {
        console.error("Socket experienced errors:", err);
        ws.close();
      };

      socketRef.current = ws;
    }

    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [wsUrl]);

  return { state, connected };
}
