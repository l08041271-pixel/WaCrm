import React from "react";
import { MessageSquare, RefreshCw, Layers, TrendingUp, AlertCircle, Gamepad2 } from "lucide-react";

interface HeaderProps {
  onReset: () => void;
  totalLeads: number;
  averageEngagement: number;
  completedCampaigns: number;
  isProcessing: boolean;
  isSimulated: boolean;
}

export default function Header({
  onReset,
  totalLeads,
  averageEngagement,
  completedCampaigns,
  isProcessing,
  isSimulated
}: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0D1117] px-6 py-4" id="app-header">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center bg-emerald-500 font-bold text-black rounded-none">
            <MessageSquare className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <h1 className="font-sans text-lg font-bold tracking-tight text-white flex items-center gap-2">
              AETHER WA-CRM
              <span className="bg-[#10B981]/10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-500 uppercase tracking-widest border border-emerald-500/20">
                AI Sales Core
              </span>
            </h1>
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-mono">
              Autonomous Lead Nurturing, Follow-Ups & Smart Sheet Broadcast
            </p>
          </div>
        </div>

        {/* Micro-Stats / Key Metrics */}
        <div className="flex flex-wrap items-center gap-6 w-full lg:w-auto">
          <div className="grid grid-cols-3 gap-6 border-l border-slate-800 pl-6 pr-4 py-1.5 text-xs">
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Total Leads</span>
              <span className="text-sm font-bold text-white font-mono">{totalLeads}</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Avg Eng.</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">{averageEngagement}%</span>
            </div>
            <div>
              <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">Campaigns</span>
              <span className="text-sm font-bold text-white font-mono">{completedCampaigns}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto lg:ml-0">
            {isSimulated && (
              <div className="flex items-center gap-1.5 border border-amber-800/40 bg-amber-950/20 px-3 py-1.5 text-xs text-amber-300 font-mono text-[9px] uppercase">
                <AlertCircle className="h-3 w-3 shrink-0" />
                SIMULATED_AI
              </div>
            )}
            <div className="flex items-center gap-2 border border-slate-800 bg-[#0A0C10] px-3 py-1.5">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
              <span className="font-mono text-[9px] uppercase text-slate-400 tracking-wider">
                {isProcessing ? "AGENT_WORKING" : "AGENT_IDLE"}
              </span>
            </div>
            <a
              href="/antigravity_game.html"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/40 hover:border-cyan-400 px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 transition hover:text-white hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] active:scale-95"
              id="antigravity-game-btn"
              title="Launch Three.js 3D Antigravity Game"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-cyan-400" />
              ANTIGRAVITY GAME
            </a>
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 bg-[#0A0C10] border border-slate-800 px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 transition hover:bg-slate-900 hover:text-white active:scale-95"
              id="reset-dashboard-btn"
            >
              <RefreshCw className={`h-3 w-3 ${isProcessing ? "animate-spin" : ""}`} />
              RESET
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
