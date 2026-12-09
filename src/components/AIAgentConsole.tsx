import React, { useState } from "react";
import {
  Cpu,
  Sparkles,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  Terminal,
  Clock,
  ArrowRight,
  ShieldCheck,
  Send,
  Zap
} from "lucide-react";
import { Lead, AgentLog } from "../types";

interface AIAgentConsoleProps {
  leads: Lead[];
  logs: AgentLog[];
  onTriggerScan: () => Promise<any[]>;
  onApplyRecommendation: (leadId: string, action: string, scoreDelta: number, draft: string) => void;
  isScanning: boolean;
}

export default function AIAgentConsole({
  leads,
  logs,
  onTriggerScan,
  onApplyRecommendation,
  isScanning
}: AIAgentConsoleProps) {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [terminalLines, setTerminalLines] = useState<string[]>([
    "CRM Agent online. Standing by for scan instructions...",
    "Gateway healthy. Connection established on WhatsApp sandbox channel."
  ]);

  const handleRunScan = async () => {
    setRecommendations([]);
    setCompletedIds([]);
    
    // Simulate terminal outputs as scanning takes place
    const timestamp = new Date().toLocaleTimeString();
    setTerminalLines((prev) => [
      `[${timestamp}] SCAN: Fetching current lead collection... (${leads.length} leads)`,
      `[${timestamp}] AI_ENGINE: Formulating contextual insights based on notes and logs...`,
      ...prev
    ]);

    try {
      const results = await onTriggerScan();
      setRecommendations(results);
      
      const finishedTime = new Date().toLocaleTimeString();
      setTerminalLines((prev) => [
        `[${finishedTime}] AI_ENGINE: Deep stochastic scan completed successfully.`,
        `[${finishedTime}] INTELLIGENCE: Computed ${results.length} action plans for inactive/critical leads.`,
        ...prev
      ]);
    } catch (err) {
      setTerminalLines((prev) => [
        `[${timestamp}] ERROR: Remote scanning failure. Swapping to backup parser.`,
        ...prev
      ]);
    }
  };

  const handleSendFollowUp = (rec: any) => {
    onApplyRecommendation(rec.leadId, rec.suggestedAction, rec.engagementScoreDelta, rec.messageDraft);
    setCompletedIds((prev) => [...prev, rec.leadId]);
    
    const timestamp = new Date().toLocaleTimeString();
    setTerminalLines((prev) => [
      `[${timestamp}] DISPATCH: Follow-up message sent to Lead ID: ${rec.leadId}!`,
      `[${timestamp}] UPDATE: Engagement score increased by +${rec.engagementScoreDelta} units.`,
      ...prev
    ]);
  };

  const getDeltaBadge = (delta: number) => {
    if (delta > 0) return `text-emerald-400 bg-emerald-500/10 border-emerald-500/20`;
    return `text-slate-400 bg-slate-500/10 border-slate-700`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="ai-agent-console">
      {/* LEFT COLUMN: Agent status & Live logs */}
      <div className="lg:col-span-1 flex flex-col space-y-4">
        <div className="border border-slate-800 bg-[#0D1117] p-4 flex-1 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2.5">
              <Cpu className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                Autonomous Executive Engine
              </h3>
            </div>

            <p className="text-[10.5px] text-slate-400 leading-relaxed font-mono">
              The Aether sales assistant actively monitors CRM pipelines to isolate inactive leads, computes response copy using Gemini models, and schedules conversational triggers to recover engagement.
            </p>

            {/* Micro details */}
            <div className="mt-5 space-y-3 font-mono text-[10px]">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
                <span className="text-slate-500">Autonomous Follow-Ups</span>
                <span className="text-emerald-400 font-bold">Enabled (Auto-Queue)</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
                <span className="text-slate-500">AI Personalization</span>
                <span className="text-emerald-400 font-bold">Gemini-3.5-Flash</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-850">
                <span className="text-slate-500">Inactivity Trigger Threshold</span>
                <span className="text-white">48 Hours Inactive</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-black px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition flex items-center justify-center gap-2"
            >
              <Zap className="h-3.5 w-3.5 fill-black" />
              {isScanning ? "Scanning Pipelines..." : "Scan & Formulate Follow-Ups"}
            </button>
          </div>
        </div>

        {/* Real-time Agent Log Terminal */}
        <div className="border border-slate-800 bg-[#0D1117] p-4 flex-1 flex flex-col min-h-[220px]">
          <div className="flex items-center gap-1.5 mb-3">
            <Terminal className="h-4.5 w-4.5 text-emerald-400" />
            <span className="font-mono text-[10px] uppercase font-bold text-slate-300 tracking-wider">
              Autonomous Agent Log Terminal
            </span>
          </div>

          <div className="flex-1 bg-[#0A0C10] border border-slate-850 p-3 overflow-y-auto text-[9.5px] text-emerald-500/80 font-mono space-y-1.5 h-44">
            {terminalLines.map((line, i) => (
              <div key={i} className="leading-tight">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: AI recommendations dashboard */}
      <div className="lg:col-span-2 border border-slate-800 bg-[#0D1117] p-4 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-amber-400" />
              <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                Sales Agent Recommendations ({recommendations.length})
              </h3>
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-500">
              Computed dynamically via Gemini API
            </span>
          </div>

          {/* Recommendations list */}
          {recommendations.length === 0 ? (
            <div className="h-96 border border-dashed border-slate-800/80 flex flex-col items-center justify-center text-center p-6 bg-[#0A0C10]">
              <Cpu className="h-10 w-10 text-slate-700 mb-3 animate-pulse" />
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest font-bold">
                No active recommendations loaded
              </h4>
              <p className="text-[10px] text-slate-600 font-mono max-w-sm mt-1.5 leading-relaxed">
                Click the <span className="text-emerald-500 font-bold">Scan & Formulate</span> button on the left to trigger the AI analysis engine on current pipeline leads.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {recommendations.map((rec, index) => {
                const lead = leads.find((l) => l.id === rec.leadId);
                const isSent = completedIds.includes(rec.leadId);

                return (
                  <div
                    key={index}
                    className={`border p-3.5 transition text-left flex flex-col justify-between md:flex-row md:items-start gap-4 ${
                      isSent
                        ? "border-emerald-500/20 bg-emerald-950/5 opacity-50"
                        : "border-slate-800 bg-[#0A0C10]"
                    }`}
                  >
                    <div className="space-y-2 flex-1">
                      {/* Badge / Lead Details */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-white">{lead?.name || "Target Lead"}</span>
                        <span className="text-[9px] font-mono text-slate-500 uppercase">
                          ({lead?.company})
                        </span>
                        <span className="text-[8px] font-mono px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-400">
                          Stage: {lead?.status}
                        </span>
                        <span className={`text-[8px] font-mono px-1.5 py-0.5 border ${getDeltaBadge(rec.engagementScoreDelta)}`}>
                          Proj: +{rec.engagementScoreDelta}% Eng
                        </span>
                      </div>

                      {/* AI Reasoning Text */}
                      <p className="text-[10px] text-slate-400 font-mono leading-relaxed bg-[#0D1117] p-2 border border-slate-850">
                        <span className="text-amber-500 font-semibold uppercase text-[9px] block mb-0.5">Recommended action</span>
                        {rec.reason}
                      </p>

                      {/* Prepared Message Draft */}
                      <div className="bg-[#111B21] border border-slate-850 p-2.5 rounded-sm">
                        <span className="text-[8px] uppercase tracking-wider text-emerald-400 font-mono font-bold block mb-1">
                          Personalized WhatsApp Message:
                        </span>
                        <p className="text-xs text-slate-100 leading-relaxed italic">
                          "{rec.messageDraft}"
                        </p>
                      </div>
                    </div>

                    {/* Dispatch button */}
                    <div className="shrink-0 flex items-center md:self-center">
                      <button
                        onClick={() => handleSendFollowUp(rec)}
                        disabled={isSent}
                        className={`w-full md:w-auto px-4 py-2 font-mono text-[10px] uppercase font-bold tracking-wider transition ${
                          isSent
                            ? "bg-emerald-950 border border-emerald-800/40 text-emerald-500 cursor-not-allowed"
                            : "bg-emerald-500 text-black hover:bg-emerald-600 active:scale-95 flex items-center justify-center gap-1.5"
                        }`}
                      >
                        {isSent ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Sent
                          </>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5 shrink-0" />
                            Send Now
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footnote instruction */}
        {recommendations.length > 0 && (
          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-600" />
              Last Computed: Just Now
            </span>
            <span className="text-emerald-500">
              Ready to execute WhatsApp engagement strategies
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
