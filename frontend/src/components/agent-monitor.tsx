"use client";

import { useState } from "react";
import { AgentData } from "../lib/socket";
import { Users, Search, BrainCircuit, Activity, Star, ShieldAlert } from "lucide-react";

interface AgentMonitorProps {
  agents: AgentData[];
}

export default function AgentMonitor({ agents }: AgentMonitorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<string>("All");

  const roles = ["All", "Scientist", "Engineer", "Strategist", "Governance", "Economic", "Curator", "Reflection", "Explorer"];

  const filteredAgents = agents.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || a.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  const getRoleBadgeColor = (role: string) => {
    const badges: Record<string, string> = {
      Scientist: "bg-[#22d3ee]/10 text-[#22d3ee] border-[#22d3ee]/30",
      Engineer: "bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30",
      Strategist: "bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30",
      Governance: "bg-[#a855f7]/10 text-[#a855f7] border-[#a855f7]/30",
      Economic: "bg-[#e11d48]/10 text-[#e11d48] border-[#e11d48]/30",
      Curator: "bg-[#6366f1]/10 text-[#6366f1] border-[#6366f1]/30",
      Reflection: "bg-[#ec4899]/10 text-[#ec4899] border-[#ec4899]/30",
      Explorer: "bg-[#14b8a6]/10 text-[#14b8a6] border-[#14b8a6]/30",
    };
    return badges[role] || "bg-gray-700/10 text-gray-400 border-gray-600/30";
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-cyber-border/30 pb-2">
        <div className="flex items-center gap-2">
          <Users className="text-cyber-primary w-4.5 h-4.5" />
          <h2 className="text-sm font-bold tracking-widest text-cyber-text uppercase font-orbitron">
            Cognitive Agent Observer
          </h2>
        </div>
        <span className="text-xs font-mono text-cyber-primary bg-cyber-primary/10 px-2 py-0.5 rounded-full border border-cyber-primary/20">
          {agents.length} Active Minds
        </span>
      </div>

      {/* Filter and search bars */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            placeholder="Query Agent Node..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0d0a1b]/60 border border-cyber-border/40 rounded px-2.5 py-1.5 pl-8 text-xs text-cyber-text focus:outline-none focus:border-cyber-accent focus:bg-[#0d0a1b] font-mono transition-all"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-[#0d0a1b]/60 border border-cyber-border/40 rounded px-2 py-1.5 text-xs text-cyber-text focus:outline-none focus:border-cyber-accent font-mono"
        >
          {roles.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      {/* Layout Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-hidden flex-1 min-h-[300px]">
        {/* Agent Cards Grid */}
        <div className="overflow-y-auto max-h-[350px] border border-cyber-border/20 rounded bg-[#070512]/30 p-2 space-y-2">
          {filteredAgents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => setSelectedAgentId(agent.id)}
              className={`p-2.5 rounded border transition-all cursor-pointer font-mono text-xs flex flex-col justify-between ${
                selectedAgentId === agent.id
                  ? "bg-cyber-primary/15 border-cyber-accent shadow-md shadow-cyber-primary/5"
                  : "bg-[#0c091f]/50 border-cyber-border/30 hover:border-cyber-primary/60 hover:bg-[#0e0a24]/80"
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-cyber-text font-orbitron">{agent.name}</span>
                <span className={`text-[9px] border px-1.5 py-0.5 rounded font-mono uppercase tracking-widest ${getRoleBadgeColor(agent.role)}`}>
                  {agent.role}
                </span>
              </div>
              <div className="text-[10px] text-gray-400 mb-2 truncate">
                State: <span className="text-cyber-accent font-semibold">{agent.state}</span> | Sector: <span className="text-cyber-text">{agent.current_sector}</span>
              </div>
              {/* Meters */}
              <div className="grid grid-cols-3 gap-2 text-[9px]">
                <div>
                  <div className="flex justify-between mb-0.5 text-gray-500">
                    <span>NRG</span>
                    <span className="text-cyber-neonGreen">{agent.energy}%</span>
                  </div>
                  <div className="w-full bg-gray-900 h-1 rounded overflow-hidden">
                    <div className="bg-cyber-neonGreen h-full" style={{ width: `${agent.energy}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5 text-gray-500">
                    <span>REP</span>
                    <span className="text-cyber-primary">{agent.reputation}</span>
                  </div>
                  <div className="w-full bg-gray-900 h-1 rounded overflow-hidden">
                    <div className="bg-cyber-primary h-full" style={{ width: `${agent.reputation}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-0.5 text-gray-500">
                    <span>CRD</span>
                    <span className="text-amber-400">{Math.round(agent.compute_credits)}</span>
                  </div>
                  <div className="w-full bg-gray-900 h-1 rounded overflow-hidden">
                    <div className="bg-amber-400 h-full" style={{ width: `${Math.min(100, agent.compute_credits)}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredAgents.length === 0 && (
            <div className="text-center text-gray-500 py-10 text-xs font-mono">
              No matching intelligence vectors located.
            </div>
          )}
        </div>

        {/* Detailed Inspector Panel */}
        <div className="border border-cyber-border/30 rounded bg-[#0b081c]/70 p-3 font-mono text-xs overflow-y-auto max-h-[350px]">
          {selectedAgent ? (
            <div className="space-y-4">
              <div className="border-b border-cyber-border/40 pb-2 flex justify-between items-start">
                <div>
                  <h3 className="text-cyber-accent font-bold text-sm font-orbitron">{selectedAgent.name}</h3>
                  <p className="text-[10px] text-gray-400">Node ID: {selectedAgent.id} | Generation: {selectedAgent.traits.generation}</p>
                </div>
                <span className={`text-[10px] border px-2 py-0.5 rounded font-bold uppercase ${getRoleBadgeColor(selectedAgent.role)}`}>
                  {selectedAgent.role}
                </span>
              </div>

              {/* Speech box */}
              <div className="bg-[#05030e] border border-cyber-border/40 rounded p-2.5 italic text-cyber-text text-[11px] leading-relaxed relative flex items-start gap-2 shadow-inner">
                <BrainCircuit className="w-4 h-4 text-cyber-accent shrink-0 mt-0.5" />
                <div>
                  <span className="text-[9px] text-cyber-primary block font-bold not-italic font-orbitron uppercase mb-1">Inner Dialogue Stream:</span>
                  &ldquo;{selectedAgent.recent_dialogue}&rdquo;
                </div>
              </div>

              {/* Traits Radar Metrics */}
              <div>
                <h4 className="text-cyber-primary font-bold text-[10px] uppercase border-b border-cyber-border/20 mb-2 font-orbitron tracking-wider flex items-center gap-1">
                  <Star className="w-3 h-3 text-cyber-primary" /> Evolutionary Personality Traits
                </h4>
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-[#05030e]/40 p-2 rounded">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Curiosity:</span>
                    <span className="text-cyber-accent">{selectedAgent.traits.curiosity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Adaptability:</span>
                    <span className="text-[#10b981]">{selectedAgent.traits.adaptability}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Collaboration:</span>
                    <span className="text-[#a855f7]">{selectedAgent.traits.collaboration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Greed:</span>
                    <span className="text-[#ef4444]">{selectedAgent.traits.greed}</span>
                  </div>
                  <div className="col-span-2 flex justify-between border-t border-gray-900 pt-1 mt-1 font-bold">
                    <span className="text-gray-400">Intelligence Index:</span>
                    <span className="text-amber-400">{selectedAgent.traits.intelligence}</span>
                  </div>
                </div>
              </div>

              {/* Belief weights */}
              <div>
                <h4 className="text-cyber-primary font-bold text-[10px] uppercase border-b border-cyber-border/20 mb-2 font-orbitron tracking-wider flex items-center gap-1">
                  <Activity className="w-3 h-3 text-cyber-primary" /> Dynamic World Belief Vector
                </h4>
                <div className="space-y-1.5 bg-[#05030e]/40 p-2 rounded">
                  {Object.entries(selectedAgent.beliefs).map(([key, val]) => (
                    <div key={key}>
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="text-gray-400 capitalize">{key.replace("_", " ")}:</span>
                        <span className="text-cyber-accent">{val}</span>
                      </div>
                      <div className="w-full bg-gray-900 h-1 rounded overflow-hidden">
                        <div className="bg-cyber-accent h-full" style={{ width: `${val * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Current task description */}
              <div>
                <h4 className="text-cyber-primary font-bold text-[10px] uppercase border-b border-cyber-border/20 mb-1 font-orbitron tracking-wider flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-cyber-primary" /> Active Computational Operation
                </h4>
                <div className="text-[10px] text-cyber-text bg-[#070512] p-2 rounded border border-cyber-border/20">
                  {selectedAgent.current_task}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 py-16">
              <BrainCircuit className="w-10 h-10 text-cyber-border mb-3 animate-pulse" />
              <p className="font-orbitron font-bold text-cyber-border uppercase text-[10px] tracking-widest">
                System Awaiting Selection
              </p>
              <p className="text-[9px] text-gray-600 mt-1 max-w-[200px]">
                Trigger telemetry inspection by selecting a node from the agent directory stream.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
