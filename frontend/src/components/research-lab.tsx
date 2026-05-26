"use client";

import { useState } from "react";
import { CivilizationState } from "../lib/socket";
import { FlaskConical, Award, HelpCircle, CheckCircle, AlertTriangle, ArrowUpRight } from "lucide-react";

interface ResearchLabProps {
  state: CivilizationState;
  onRunExperiment: (hypothesisId: string) => Promise<void>;
}

export default function ResearchLab({ state, onRunExperiment }: ResearchLabProps) {
  const [loadingHyp, setLoadingHyp] = useState<string | null>(null);
  const [expResult, setExpResult] = useState<{ status: string; msg: string } | null>(null);

  const handleExperiment = async (id: string) => {
    setLoadingHyp(id);
    setExpResult(null);
    try {
      // Trigger experiment POST request
      const response = await fetch("http://localhost:8000/api/sim/experiment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hypothesis_id: id })
      });
      const data = await response.json();
      if (data.status === "Success") {
        setExpResult({
          status: "Success",
          msg: `Breakthrough achieved! ${data.breakthrough.title} increases technology multiplier by +${data.breakthrough.boost}x.`
        });
      } else {
        setExpResult({
          status: "Failed",
          msg: "Negative empirical evidence. The hypothesis failed validation testing."
        });
      }
      // Re-trigger global refresh parent call
      await onRunExperiment(id);
    } catch (err) {
      console.error("Experiment dispatch failed:", err);
      setExpResult({ status: "Error", msg: "Connection timed out during state collapse." });
    } finally {
      setLoadingHyp(null);
    }
  };

  return (
    <div className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-cyber-border/30 pb-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="text-cyber-accent animate-pulse w-4.5 h-4.5" />
          <h2 className="text-sm font-bold tracking-widest text-cyber-text uppercase font-orbitron">
            Autonomous Research Spires
          </h2>
        </div>
        <span className="text-xs font-mono text-cyber-accent bg-cyber-accent/10 px-2 py-0.5 rounded-full border border-cyber-accent/20">
          Tech Rating: {state.technological_multiplier}x
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-hidden min-h-[300px]">
        {/* Hypotheses Queue */}
        <div className="flex flex-col h-full justify-between">
          <div>
            <h3 className="text-xs font-bold text-gray-400 font-orbitron uppercase mb-2 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Empirical Hypotheses Pool
            </h3>
            
            <div className="space-y-2 overflow-y-auto max-h-[250px] pr-1">
              {state.hypotheses.map((hyp) => (
                <div key={hyp.id} className="p-3 bg-[#0d0a1b]/60 border border-cyber-border/30 rounded font-mono text-xs hover:border-cyber-accent/60 transition-all">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-cyber-accent font-bold font-orbitron text-[10px]">{hyp.id}</span>
                    <span className="text-[9px] text-gray-500">Epoch {hyp.epoch}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mb-1 leading-relaxed italic">&ldquo;{hyp.premise}&rdquo;</p>
                  
                  <div className="grid grid-cols-2 gap-x-2 text-[9px] text-gray-500 mb-2 border-t border-gray-900 pt-1.5 mt-1.5">
                    <div>Complexity: <span className="text-cyber-primary">{hyp.complexity}</span></div>
                    <div>Est. Yield: <span className="text-cyber-neonGreen">+{hyp.estimated_impact}x</span></div>
                  </div>

                  <button
                    onClick={() => handleExperiment(hyp.id)}
                    disabled={loadingHyp !== null}
                    className="w-full bg-[#1e153a] hover:bg-cyber-accent hover:text-black border border-cyber-accent/30 text-cyber-accent text-[10px] uppercase font-bold py-1 px-2 rounded tracking-widest font-orbitron flex items-center justify-center gap-1 transition-all disabled:opacity-40"
                  >
                    {loadingHyp === hyp.id ? (
                      <span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full" />
                    ) : (
                      <>Collate & Validate <ArrowUpRight className="w-3.5 h-3.5" /></>
                    )}
                  </button>
                </div>
              ))}
              
              {state.hypotheses.length === 0 && (
                <div className="text-center text-gray-500 py-12 text-xs">
                  Awaiting Scientist hypothesis generations...
                </div>
              )}
            </div>
          </div>

          {/* Experiment Result Alert Box */}
          {expResult && (
            <div className={`mt-2 p-2.5 rounded border font-mono text-[10px] flex items-start gap-2 shadow ${
              expResult.status === "Success"
                ? "bg-cyber-neonGreen/10 border-cyber-neonGreen/40 text-cyber-neonGreen"
                : expResult.status === "Failed"
                ? "bg-cyber-neonRed/10 border-cyber-neonRed/40 text-cyber-neonRed"
                : "bg-cyber-neonOrange/10 border-cyber-neonOrange/40 text-cyber-neonOrange"
            }`}>
              {expResult.status === "Success" ? (
                <CheckCircle className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <div>
                <span className="font-bold block uppercase mb-0.5">Empirical Telemetry:</span>
                {expResult.msg}
              </div>
            </div>
          )}
        </div>

        {/* Validated Breakthroughs Tech Tree */}
        <div className="flex flex-col h-full justify-between">
          <div>
            <h3 className="text-xs font-bold text-gray-400 font-orbitron uppercase mb-2 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Validated Cognitive Breakthroughs
            </h3>

            <div className="space-y-2 overflow-y-auto max-h-[300px] pr-1">
              {state.validated_theories.map((theory) => (
                <div key={theory.id} className="p-2.5 bg-cyber-primary/10 border border-cyber-primary/30 rounded font-mono text-xs flex justify-between items-center shadow-sm">
                  <div>
                    <div className="text-cyber-text font-bold text-[10px]">{theory.title}</div>
                    <div className="text-[9px] text-gray-500">Validated by: {theory.author}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[9px] text-cyber-neonGreen bg-cyber-neonGreen/15 border border-cyber-neonGreen/30 px-1.5 py-0.5 rounded font-bold">
                      +{theory.boost}x Yield
                    </span>
                    <div className="text-[9px] text-gray-500 mt-1">Epoch {theory.epoch}</div>
                  </div>
                </div>
              ))}

              {state.validated_theories.length === 0 && (
                <div className="text-center text-gray-500 py-16 text-xs">
                  Zero breakthroughs recorded. Trigger experiments to grow technological base.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
