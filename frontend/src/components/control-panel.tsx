"use client";

import { useState } from "react";
import { CivilizationState } from "../lib/socket";
import { Play, Pause, Activity, Zap, ShieldAlert, Sparkles, RefreshCw } from "lucide-react";

interface ControlPanelProps {
  state: CivilizationState;
  onRefresh: () => void;
}

export default function ControlPanel({ state, onRefresh }: ControlPanelProps) {
  const [isRunning, setIsRunning] = useState(true);
  const [speed, setSpeed] = useState(2.0); // seconds per epoch
  const [anomalyLoading, setAnomalyLoading] = useState(false);

  const triggerControl = async (action: string, customSpeed?: number) => {
    try {
      const payload: Record<string, any> = { action };
      if (customSpeed !== undefined) {
        payload.speed = customSpeed;
      }
      
      const response = await fetch("http://localhost:8000/api/sim/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.status === "Success") {
        if (action === "pause") setIsRunning(false);
        if (action === "resume") setIsRunning(true);
        if (customSpeed !== undefined) setSpeed(customSpeed);
        onRefresh();
      }
    } catch (err) {
      console.error("Control instruction collapse:", err);
    }
  };

  const handleInjectAnomaly = async () => {
    setAnomalyLoading(true);
    await triggerControl("anomaly");
    setTimeout(() => setAnomalyLoading(false), 1000);
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border grid grid-cols-1 lg:grid-cols-4 gap-4 font-mono text-xs text-cyber-text">
      {/* 1. Global Core Telemetry Gauges */}
      <div className="flex flex-col justify-between border-r border-cyber-border/20 pr-4 gap-2">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-orbitron block mb-1">
            AGI Civilization Epoch
          </span>
          <div className="text-2xl font-black text-cyber-accent font-orbitron flex items-baseline gap-1 animate-pulse">
            TICK <span className="text-3xl">{state.tick}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px] bg-cyber-bg/40 p-2 rounded">
          <div>Market Energy: <span className="text-cyber-accent font-bold">${state.market_prices.energy}</span></div>
          <div>Market Compute: <span className="text-cyber-primary font-bold">${state.market_prices.compute}</span></div>
        </div>
      </div>

      {/* 2. System Integrity & Stability Index */}
      <div className="flex flex-col justify-between border-r border-cyber-border/20 px-2 gap-2">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-orbitron block mb-1">
            Civilization Equilibrium
          </span>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-black font-orbitron ${
              state.global_stability > 0.75
                ? "text-cyber-neonGreen"
                : state.global_stability > 0.45
                ? "text-cyber-neonOrange"
                : "text-cyber-neonRed animate-bounce"
            }`}>
              {Math.round(state.global_stability * 100)}% STABLE
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-cyber-border/30">
          <div
            className={`h-full transition-all duration-500 ${
              state.global_stability > 0.75
                ? "bg-cyber-neonGreen"
                : state.global_stability > 0.45
                ? "bg-cyber-neonOrange"
                : "bg-cyber-neonRed"
            }`}
            style={{ width: `${state.global_stability * 100}%` }}
          />
        </div>
      </div>

      {/* 3. Threat Level Anomalies List */}
      <div className="flex flex-col justify-between border-r border-cyber-border/20 px-2 gap-2">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-orbitron block mb-1">
            Active System Anomalies
          </span>
          <div className="flex items-center gap-1.5 text-cyber-neonOrange text-sm font-bold font-orbitron">
            <ShieldAlert className={`w-4 h-4 shrink-0 ${state.active_anomalies.length > 0 ? "animate-bounce" : ""}`} />
            {state.active_anomalies.length} Critical Faults
          </div>
        </div>
        <div className="text-[9px] text-gray-400 max-h-[40px] overflow-y-auto">
          {state.active_anomalies.length > 0 ? (
            state.active_anomalies.map((anm) => (
              <div key={anm.id} className="text-cyber-neonRed truncate">
                ⚠️ {anm.name} in {anm.sector}
              </div>
            ))
          ) : (
            <div className="text-cyber-neonGreen">✓ Compute sectors within normal tolerances.</div>
          )}
        </div>
      </div>

      {/* 4. Controls Matrix */}
      <div className="flex flex-col justify-between pl-2 gap-2.5">
        <div className="flex items-center gap-2">
          {isRunning ? (
            <button
              onClick={() => triggerControl("pause")}
              className="bg-amber-950 hover:bg-amber-800 border border-amber-500/40 text-amber-400 py-1.5 px-3 rounded flex items-center gap-1 font-bold font-orbitron uppercase text-[9px] tracking-wider transition-all"
            >
              <Pause className="w-3.5 h-3.5" /> Freeze Clock
            </button>
          ) : (
            <button
              onClick={() => triggerControl("resume")}
              className="bg-[#132c25] hover:bg-cyber-neonGreen hover:text-black border border-cyber-neonGreen/40 text-cyber-neonGreen py-1.5 px-3 rounded flex items-center gap-1 font-bold font-orbitron uppercase text-[9px] tracking-wider transition-all"
            >
              <Play className="w-3.5 h-3.5" /> Evolve Clock
            </button>
          )}

          <button
            onClick={() => triggerControl("step")}
            className="bg-[#1f153a] hover:bg-cyber-primary border border-cyber-primary/40 text-cyber-primary hover:text-white py-1.5 px-3 rounded flex items-center gap-1 font-bold font-orbitron uppercase text-[9px] tracking-wider transition-all"
          >
            Step Epoch
          </button>
        </div>

        <div className="flex items-center gap-2 justify-between">
          {/* Inject anomaly trigger */}
          <button
            onClick={handleInjectAnomaly}
            disabled={anomalyLoading}
            className="bg-red-950/60 hover:bg-red-800 border border-red-500/30 text-red-400 hover:text-white py-1 px-2.5 rounded font-bold font-orbitron uppercase text-[9px] transition-all disabled:opacity-40"
          >
            Inject Crisis
          </button>
          
          {/* Speed settings dial */}
          <div className="flex gap-1 border border-cyber-border/40 rounded overflow-hidden">
            {[0.5, 1.0, 2.0, 5.0].map((s) => (
              <button
                key={s}
                onClick={() => triggerControl("resume", s)}
                className={`px-1.5 py-0.5 text-[8px] font-bold ${
                  speed === s
                    ? "bg-cyber-accent text-black font-extrabold"
                    : "bg-cyber-panel hover:bg-cyber-primary/20 text-cyber-text"
                }`}
              >
                {s}s
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
