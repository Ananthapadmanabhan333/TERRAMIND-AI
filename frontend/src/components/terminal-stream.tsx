"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal, Shield, Cpu, RefreshCw, Send } from "lucide-react";

interface TerminalStreamProps {
  logs: string[];
}

export default function TerminalStream({ logs }: TerminalStreamProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cliInput, setCliInput] = useState("");
  const [terminalResponses, setTerminalResponses] = useState<string[]>([]);

  // Auto-scroll to bottom of logs on updates
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, terminalResponses]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliInput.trim()) return;

    const cmd = cliInput.toLowerCase().trim();
    let resp = "";

    if (cmd === "help") {
      resp = "GENESIS CLI v1.0.0. Supported commands:\n  > status - Report system wellness and thread loops\n  > clear - Refresh operational console outputs\n  > diagnostics - Verify agent matrix weights\n  > help - List CLI operators";
    } else if (cmd === "status") {
      resp = "CIVILIZATION METRICS:\n  > Cognitive Thread status: ACTIVE\n  > WebSocket channel: HEALTHY\n  > Event coordinator delay: nominal\n  > Mutation threshold rate: 0.15s";
    } else if (cmd === "clear") {
      setTerminalResponses([]);
      setCliInput("");
      return;
    } else if (cmd === "diagnostics") {
      resp = "DIAGNOSTIC SUMMARY:\n  > Agent memory caches: compressed\n  > Grid resource matrices: in balance\n  > Spatial node layout checks: OK\n  > Evolutionary parameters: stable";
    } else {
      resp = `Genesis command parser error: Operator '${cliInput}' not found. Type 'help' for instructions.`;
    }

    setTerminalResponses((prev) => [...prev, `[USER] ${cliInput}`, `[SYSTEM] ${resp}`]);
    setCliInput("");
  };

  const getLogColor = (log: string) => {
    if (log.includes("❌")) return "text-cyber-neonRed";
    if (log.includes("⚠️") || log.includes("anomalies")) return "text-cyber-neonOrange font-semibold";
    if (log.includes("🎉") || log.includes("BREAKTHROUGH")) return "text-cyber-accent font-bold";
    if (log.includes("🧬") || log.includes("offspring")) return "text-cyber-primary font-semibold";
    if (log.includes("⚖️")) return "text-indigo-400 font-semibold";
    return "text-cyber-text";
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col h-full">
      <div className="flex items-center justify-between mb-3 border-b border-cyber-border/30 pb-2">
        <div className="flex items-center gap-2">
          <Terminal className="text-cyber-neonGreen animate-pulse w-4.5 h-4.5" />
          <h2 className="text-sm font-bold tracking-widest text-cyber-text uppercase font-orbitron">
            Core Cybernetic Terminal Log
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-cyber-neonGreen bg-cyber-neonGreen/10 border border-cyber-neonGreen/20 px-2 py-0.5 rounded">
          <Cpu className="w-3.5 h-3.5" /> SECURE CONSOLE
        </div>
      </div>

      {/* Log screen container */}
      <div
        ref={containerRef}
        className="flex-1 bg-[#05030e]/95 border border-cyber-border/40 rounded p-3 font-mono text-[11px] overflow-y-auto max-h-[300px] space-y-1.5 shadow-inner"
        style={{ minHeight: "220px" }}
      >
        <div className="text-gray-500 text-[10px]">
          [SYSTEM CORE INITIALIZED] Sub-space messaging channels fully listening on :8000
        </div>
        {logs.map((log, idx) => (
          <div key={idx} className={`leading-relaxed break-words ${getLogColor(log)}`}>
            {log}
          </div>
        ))}
        {terminalResponses.map((resp, idx) => (
          <div
            key={`resp-${idx}`}
            className={`leading-relaxed whitespace-pre-wrap ${
              resp.startsWith("[USER]") ? "text-cyber-accent font-bold" : "text-cyber-neonGreen"
            }`}
          >
            {resp}
          </div>
        ))}
      </div>

      {/* CommandLine Prompt */}
      <form onSubmit={handleCommand} className="flex gap-2 mt-3">
        <div className="flex-1 relative flex items-center bg-[#070514]/60 border border-cyber-border/30 rounded pl-2.5">
          <span className="text-cyber-neonGreen text-xs font-mono mr-1.5 select-none font-bold">&gt;_</span>
          <input
            type="text"
            value={cliInput}
            onChange={(e) => setCliInput(e.target.value)}
            placeholder="Initialize operator command (e.g. 'help', 'status', 'diagnostics')..."
            className="w-full bg-transparent border-none text-xs text-cyber-neonGreen font-mono py-1.5 focus:outline-none focus:ring-0"
          />
        </div>
        <button
          type="submit"
          className="bg-[#132c25] hover:bg-cyber-neonGreen hover:text-black border border-cyber-neonGreen/40 text-cyber-neonGreen px-4.5 rounded text-xs uppercase font-bold tracking-widest font-orbitron transition-all flex items-center justify-center gap-1.5"
        >
          Execute <Send className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
}
