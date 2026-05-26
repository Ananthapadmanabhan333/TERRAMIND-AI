"use client";

import { useState } from "react";
import { useSimulationSocket } from "../lib/socket";
import WorldMap from "../components/world-map";
import AgentMonitor from "../components/agent-monitor";
import ResearchLab from "../components/research-lab";
import MemoryExplorer from "../components/memory-explorer";
import TerminalStream from "../components/terminal-stream";
import ControlPanel from "../components/control-panel";
import { Brain, Cpu, Database, Network, ShieldCheck, Flame } from "lucide-react";

export default function Home() {
  const { state, connected } = useSimulationSocket("ws://localhost:8000/api/ws/telemetry");
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  const handleRefresh = async () => {
    // Parent trigger to force re-fetch or sync state on manual steps
    console.log("Forcing parent state refresh...");
  };

  const handleRunExperiment = async (id: string) => {
    console.log(`Experiment validated locally for: ${id}`);
  };

  // Render highly immersive glassmorphic connection loading state if backend is offline
  if (!state) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-cyber-bg p-6 text-cyber-text text-center select-none font-mono">
        <div className="glass-panel max-w-lg w-full p-8 rounded-2xl border border-cyber-border/40 relative overflow-hidden flex flex-col items-center gap-6 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-tr from-cyber-primary/5 via-transparent to-cyber-accent/5 pointer-events-none" />
          
          {/* Animated neon logo */}
          <div className="relative w-20 h-20 flex items-center justify-center bg-cyber-primary/10 border border-cyber-accent/30 rounded-full hologram-pulse shadow-[0_0_30px_rgba(168,85,247,0.1)]">
            <Network className="w-10 h-10 text-cyber-accent animate-spin" style={{ animationDuration: "12s" }} />
            <Brain className="w-5 h-5 text-cyber-primary absolute" />
          </div>

          <div>
            <h1 className="text-xl font-black tracking-[0.25em] font-orbitron uppercase text-white mb-2">
              GENESIS-Ω Simulator
            </h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">
              Cognitive Synchronization Terminal
            </p>
          </div>

          <div className="w-full bg-gray-950 border border-cyber-border/30 rounded p-4 text-[10px] leading-relaxed text-left text-cyber-accent space-y-1.5 shadow-inner">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-neonOrange animate-ping block"></span>
              <span>SYNCHRONIZING DIGITAL ASSEMBLE...</span>
            </div>
            <p className="text-gray-400">
              The dashboard is attempting to secure a WebSocket connection with the GENESIS-Ω core simulation engine on port <code className="text-cyber-primary">8000</code>.
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 text-xs text-gray-500 border-t border-cyber-border/20 pt-4 w-full">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-cyber-neonRed" />
              <span>Telemetry offline. Run backend engine in terminal:</span>
            </div>
            <code className="bg-[#0b0818] border border-cyber-border/20 text-cyber-primary px-3 py-1 rounded font-bold">
              python -m backend.app.main
            </code>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 lg:p-6 space-y-6 max-w-7xl mx-auto flex flex-col justify-between">
      {/* Immersive Cybernetic Dashboard Header */}
      <header className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col md:flex-row md:justify-between md:items-center gap-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyber-primary/5 via-transparent to-cyber-accent/5 pointer-events-none" />
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyber-primary/10 border border-cyber-primary/30 rounded-lg hologram-pulse shadow-[0_0_20px_rgba(168,85,247,0.1)]">
            <Flame className="w-7 h-7 text-cyber-accent shrink-0 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black tracking-widest font-orbitron uppercase text-white">
                GENESIS-Ω
              </h1>
              <span className="text-[9px] font-mono font-bold uppercase border border-cyber-neonGreen/40 bg-cyber-neonGreen/10 text-cyber-neonGreen px-1.5 py-0.5 rounded">
                STAGE-4 SUPERINTELLIGENCE SIM
              </span>
            </div>
            <p className="text-[10px] font-mono text-gray-400 tracking-wider">
              A Self-Evolving Artificial Civilization for Emergent General Intelligence.
            </p>
          </div>
        </div>

        {/* Diagnostic indexes */}
        <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
          <div className="flex items-center gap-1.5">
            <Cpu className="text-cyber-accent w-4 h-4" />
            <div>
              <span className="text-[9px] text-gray-500 block uppercase font-bold">Minds population</span>
              <span className="text-cyber-text font-semibold">{state.agents.length} nodes</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 border-l border-cyber-border/30 pl-4">
            <Database className="text-cyber-primary w-4 h-4" />
            <div>
              <span className="text-[9px] text-gray-500 block uppercase font-bold">Theories codified</span>
              <span className="text-cyber-text font-semibold">{state.validated_theories.length} laws</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 border-l border-cyber-border/30 pl-4">
            <ShieldCheck className="text-cyber-neonGreen w-4 h-4" />
            <div>
              <span className="text-[9px] text-gray-500 block uppercase font-bold">Client Sync</span>
              <span className="text-cyber-neonGreen font-semibold">ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      {/* Row 1: Simulation control matrix */}
      <ControlPanel state={state} onRefresh={handleRefresh} />

      {/* Row 2: Visual sector grid & Agent Directory list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WorldMap
          sectors={state.sectors}
          connections={state.connections}
          agents={state.agents}
          onSelectSector={(sector) => {
            setSelectedSector(sector);
            console.log("Selected sector coordinates:", sector);
          }}
        />
        <AgentMonitor agents={state.agents} />
      </div>

      {/* Row 3: Science labs & memory timelines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ResearchLab state={state} onRunExperiment={handleRunExperiment} />
        <MemoryExplorer state={state} />
      </div>

      {/* Row 4: Diagnostic terminal logs console */}
      <TerminalStream logs={state.logs} />

      {/* Footer credits */}
      <footer className="text-center font-mono text-[9px] text-gray-600 uppercase tracking-widest pt-2">
        GENESIS-Ω AGI ARCHITECTURE • DEEPMIND INFRASTRUCTURE CORE EVALUATION • LAB SYSTEM © 2026
      </footer>
    </div>
  );
}
