"use client";

import { useState } from "react";
import { CivilizationState } from "../lib/socket";
import { Database, Calendar, Eye, Bookmark, Tag } from "lucide-react";

interface MemoryExplorerProps {
  state: CivilizationState;
}

export default function MemoryExplorer({ state }: MemoryExplorerProps) {
  const [selectedSector, setSelectedSector] = useState("All");

  // Gather episodic memory blocks from all active agents
  const memoriesList = state.agents
    .flatMap((agent) =>
      (agent as any).episodic_memories ? (agent as any).episodic_memories.map((m: any) => ({
        ...m,
        agentName: agent.name,
        agentRole: agent.role
      })) : []
    )
    .sort((a, b) => b.epoch - a.epoch); // Chronological desc

  const sectors = ["All", ...state.sectors.map((s) => s.name)];

  const filteredMemories = memoriesList.filter((m) => {
    return selectedSector === "All" || m.sector === selectedSector;
  });

  const getBadgeStyle = (importance: number) => {
    if (importance >= 0.8) return "bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30";
    if (importance >= 0.5) return "bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30";
    return "bg-[#6366f1]/15 text-[#6366f1] border-[#6366f1]/30";
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-cyber-border/30 pb-2">
        <div className="flex items-center gap-2">
          <Database className="text-cyber-primary w-4.5 h-4.5" />
          <h2 className="text-sm font-bold tracking-widest text-cyber-text uppercase font-orbitron">
            Silica Memory Archives
          </h2>
        </div>
        <select
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
          className="bg-[#0d0a1b]/60 border border-cyber-border/40 rounded px-2 py-1 text-xs text-cyber-text focus:outline-none focus:border-cyber-accent font-mono"
        >
          {sectors.map((sec) => (
            <option key={sec} value={sec}>{sec}</option>
          ))}
        </select>
      </div>

      {/* Historical logs list */}
      <div className="flex-1 overflow-y-auto max-h-[350px] space-y-3 pr-1" style={{ minHeight: "260px" }}>
        {filteredMemories.slice(0, 40).map((mem) => (
          <div
            key={mem.id}
            className="p-3 bg-[#080514]/60 border-l-2 border-cyber-primary rounded border border-cyber-border/20 font-mono text-xs hover:bg-[#0c081e]/60 transition-all flex flex-col gap-1.5"
          >
            <div className="flex justify-between items-center text-[10px]">
              <div className="flex items-center gap-1">
                <Bookmark className="w-3.5 h-3.5 text-cyber-accent" />
                <span className="text-cyber-accent font-bold font-orbitron">EPOCH {mem.epoch}</span>
              </div>
              <span className={`text-[9px] border px-1.5 py-0.5 rounded font-bold uppercase ${getBadgeStyle(mem.importance)}`}>
                Imp. {mem.importance}
              </span>
            </div>

            <p className="text-cyber-text text-[11px] leading-relaxed italic">
              &ldquo;{mem.event}&rdquo;
            </p>

            <div className="flex justify-between items-center text-[9px] text-gray-500 border-t border-gray-900/60 pt-1.5 mt-0.5">
              <div>
                Subject: <span className="text-cyber-primary font-semibold">{mem.agentName}</span> ({mem.agentRole})
              </div>
              <div className="flex items-center gap-0.5">
                <Tag className="w-3.5 h-3.5" /> {mem.sector}
              </div>
            </div>
          </div>
        ))}

        {filteredMemories.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
            <Calendar className="w-8 h-8 text-cyber-border/40 mb-2" />
            <p className="font-orbitron uppercase text-[10px] tracking-wider font-bold">No snapshots indexed</p>
            <p className="text-[9px] text-gray-600 mt-1 max-w-[180px]">
              Select another coordinate filter or wait for agents to populate episodic nodes.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
