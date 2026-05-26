"use client";

import { useEffect, useRef, useState } from "react";
import { SectorData, AgentData } from "../lib/socket";
import { Compass, Server, Zap, Radio } from "lucide-react";

interface WorldMapProps {
  sectors: SectorData[];
  connections: [string, string][];
  agents: AgentData[];
  onSelectSector: (sectorName: string) => void;
}

export default function WorldMap({ sectors, connections, agents, onSelectSector }: WorldMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    // Responsive sizing
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = 420;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Dynamic particles for background network effect
    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number }> = [];
    for (let i = 0; i < 20; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 1.5 + 0.5
      });
    }

    const drawMap = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw subtle grids
      ctx.strokeStyle = "rgba(168, 85, 247, 0.05)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 2. Draw floating background data particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.fillStyle = "rgba(34, 211, 238, 0.15)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Map coordinates from 0-100 values to actual pixel layouts
      const getCoords = (sx: number, sy: number) => {
        const padding = 50;
        const rx = padding + (sx / 100) * (canvas.width - padding * 2);
        const ry = padding + (sy / 100) * (canvas.height - padding * 2);
        return { x: rx, y: ry };
      };

      // 3. Draw inter-sector link connections
      connections.forEach(([from, to]) => {
        const fromSec = sectors.find((s) => s.name === from);
        const toSec = sectors.find((s) => s.name === to);
        if (fromSec && toSec) {
          const fromPt = getCoords(fromSec.x, fromSec.y);
          const toPt = getCoords(toSec.x, toSec.y);

          const grad = ctx.createLinearGradient(fromPt.x, fromPt.y, toPt.x, toPt.y);
          grad.addColorStop(0, "rgba(168, 85, 247, 0.2)");
          grad.addColorStop(0.5, "rgba(34, 211, 238, 0.3)");
          grad.addColorStop(1, "rgba(168, 85, 247, 0.2)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(fromPt.x, fromPt.y);
          ctx.lineTo(toPt.x, toPt.y);
          ctx.stroke();

          // Draw floating pulse along the link
          const time = Date.now() * 0.001;
          const ratio = (time % 2) / 2;
          const px = fromPt.x + (toPt.x - fromPt.x) * ratio;
          const py = fromPt.y + (toPt.y - fromPt.y) * ratio;
          ctx.fillStyle = "rgba(34, 211, 238, 0.8)";
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 4. Draw sector nodes
      sectors.forEach((sec) => {
        const pt = getCoords(sec.x, sec.y);
        const isHovered = hoveredNode === sec.name;

        // Outer glow rings
        ctx.strokeStyle = isHovered ? "rgba(34, 211, 238, 0.5)" : "rgba(168, 85, 247, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isHovered ? 20 : 15, 0, Math.PI * 2);
        ctx.stroke();

        if (isHovered) {
          ctx.strokeStyle = "rgba(34, 211, 238, 0.2)";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 28, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Inner solid core based on integrity
        const color = sec.integrity < 50 ? "#ef4444" : sec.integrity < 80 ? "#f97316" : "#a855f7";
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Sector name label
        ctx.fillStyle = isHovered ? "#22d3ee" : "#e2dcfa";
        ctx.font = "bold 11px Orbitron, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sec.name, pt.x, pt.y - 25);

        // Headcount indicator
        if (sec.active_agents > 0) {
          ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
          ctx.font = "bold 9px Share Tech Mono, monospace";
          ctx.fillText(`▲ ${sec.active_agents}`, pt.x, pt.y + 24);
        }
      });

      // 5. Draw mobile agents moving across sectors
      agents.forEach((agent) => {
        if (agent.state === "Deallocated") return;

        let curX = 50;
        let curY = 50;

        if (agent.state === "Traveling" && agent.target_sector) {
          const fromSec = sectors.find((s) => s.name === agent.current_sector);
          const toSec = sectors.find((s) => s.name === agent.target_sector);
          if (fromSec && toSec) {
            const fromPt = getCoords(fromSec.x, fromSec.y);
            const toPt = getCoords(toSec.x, toSec.y);
            const r = agent.travel_progress;
            curX = fromPt.x + (toPt.x - fromPt.x) * r;
            curY = fromPt.y + (toPt.y - fromPt.y) * r;
          }
        } else {
          const sec = sectors.find((s) => s.name === agent.current_sector);
          if (sec) {
            const pt = getCoords(sec.x, sec.y);
            // Orbit location slightly when stationary
            const index = agents.indexOf(agent);
            const angle = (Date.now() * 0.001 + index * 1.5) % (Math.PI * 2);
            curX = pt.x + Math.cos(angle) * 12;
            curY = pt.y + Math.sin(angle) * 12;
          }
        }

        // Color role mappings
        const roleColors: Record<string, string> = {
          Scientist: "#22d3ee", // Teal
          Engineer: "#10b981",  // Emerald
          Strategist: "#f59e0b", // Amber
          Governance: "#a855f7", // Purple
          Economic: "#e11d48",   // Rose
          Curator: "#6366f1",    // Indigo
          Reflection: "#ec4899", // Pink
          Explorer: "#14b8a6"    // Mint
        };
        const color = roleColors[agent.role] || "#a855f7";

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(curX, curY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Glow tail for travelers
        if (agent.state === "Traveling") {
          ctx.strokeStyle = color + "44";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(curX, curY, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(drawMap);
    };

    drawMap();

    // Mouse handlers for hovered selections
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let found: string | null = null;
      const padding = 50;
      sectors.forEach((sec) => {
        const rx = padding + (sec.x / 100) * (canvas.width - padding * 2);
        const ry = padding + (sec.y / 100) * (canvas.height - padding * 2);
        const dist = Math.sqrt((mx - rx) ** 2 + (my - ry) ** 2);
        if (dist < 22) {
          found = sec.name;
        }
      });
      setHoveredNode(found);
    };

    const handleMouseClick = () => {
      if (hoveredNode) {
        onSelectSector(hoveredNode);
      }
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("click", handleMouseClick);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleMouseClick);
    };
  }, [sectors, connections, agents, hoveredNode, onSelectSector]);

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border relative flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Compass className="text-cyber-accent animate-spin w-4 h-4" />
          <h2 className="text-sm font-bold tracking-widest text-cyber-accent uppercase font-orbitron">
            World Simulation Grid Matrix
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyber-primary block"></span>
            <span>Healthy Sector</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyber-neonOrange block"></span>
            <span>Unstable</span>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-[#0b0818]/60 border border-cyber-border/40 rounded-lg overflow-hidden relative min-h-[300px]">
        <canvas ref={canvasRef} className="block w-full cursor-pointer" />
        
        {hoveredNode && (
          <div className="absolute bottom-3 left-3 bg-[#0d0a1b] border border-cyber-accent/30 p-2.5 rounded shadow-lg max-w-xs font-mono text-xs text-cyber-text">
            <div className="text-cyber-accent font-bold mb-1 flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 animate-pulse text-cyber-accent" />
              {hoveredNode}
            </div>
            <p className="text-[10px] text-gray-400 mb-2 leading-relaxed">
              {sectors.find((s) => s.name === hoveredNode)?.description}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px]">
              <div>Integrity: <span className="text-cyber-neonGreen font-semibold">{sectors.find((s) => s.name === hoveredNode)?.integrity}%</span></div>
              <div>Energy Yield: <span className="text-amber-400 font-semibold">{sectors.find((s) => s.name === hoveredNode)?.energy_yield}kW</span></div>
              <div>Rate: <span className="text-cyber-primary font-semibold">{sectors.find((s) => s.name === hoveredNode)?.compute_rate}x</span></div>
              <div>Populace: <span className="text-cyber-accent font-semibold">{sectors.find((s) => s.name === hoveredNode)?.active_agents} minds</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
