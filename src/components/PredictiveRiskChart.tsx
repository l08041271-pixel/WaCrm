import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { TrendingUp, Sparkles, ShieldCheck, AlertTriangle } from "lucide-react";
import { Lead } from "../types";

interface PredictiveRiskChartProps {
  leads: Lead[];
  agentActive: boolean;
}

export default function PredictiveRiskChart({ leads, agentActive }: PredictiveRiskChartProps) {
  // Compute initial aggregate decay score
  // Leads in "New" or "Contacted" without recent chats have higher decay score
  const getAverageDecay = () => {
    if (leads.length === 0) return 40;
    const scores = leads.map((lead) => {
      let baseDecay = 100 - lead.engagementScore;
      if (lead.pendingFollowUp) baseDecay += 15;
      if (lead.status === "New") baseDecay += 10;
      return Math.min(95, Math.max(10, baseDecay));
    });
    return Math.round(scores.reduce((a, b) => a + b, 0) / leads.length);
  };

  const currentDecayRisk = getAverageDecay();

  // Generate 7-day projection
  const generateProjectionData = () => {
    const data = [];
    const start = new Date();

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

      // Unmanaged Trend (Leads go cold, friction rises if left ignored)
      const unmanaged = Math.min(
        95,
        currentDecayRisk + i * 4.2 - Math.sin(i) * 1.5
      );

      // Managed Trend (AI active follow-ups reduce lead coldness dramatically)
      const aiActiveTrend = Math.max(
        12,
        currentDecayRisk - (i > 0 ? i * 6.5 : 0) + Math.cos(i) * 1
      );

      data.push({
        day: `Day ${i + 1}`,
        date: dateStr,
        unmanaged: Math.round(unmanaged),
        managed: Math.round(agentActive ? aiActiveTrend : unmanaged)
      });
    }
    return data;
  };

  const chartData = generateProjectionData();
  const projectedPeak = Math.max(...chartData.map((d) => d.unmanaged));
  const projectedMin = chartData[6].managed;

  return (
    <div className="border border-slate-800 bg-[#0D1117] p-5 mt-6" id="predictive-risk-chart-panel">
      {/* Panel Header */}
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center border-b border-slate-800/60 pb-3">
        <div>
          <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-500 animate-pulse" />
            7-DAY CRM LEAD DECAY RISK FORECAST
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 uppercase font-mono">
            Stochastic prediction of sales pipeline coldness & WhatsApp engagement levels
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono text-emerald-400 bg-slate-900 border border-slate-800 px-2 py-0.5">
            FORECAST_MODEL_ACTIVE
          </span>
        </div>
      </div>

      {/* Grid of micro-stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        <div className="border border-slate-800/80 bg-[#0A0C10] p-3">
          <span className="block text-[9px] font-mono uppercase text-slate-500">Current Lead Decay Risk</span>
          <span className="text-xl font-bold font-mono text-white mt-1 block">
            {currentDecayRisk}
            <span className="text-xs text-slate-500 font-normal ml-1">/100</span>
          </span>
        </div>
        <div className="border border-slate-800/80 bg-[#0A0C10] p-3">
          <span className="block text-[9px] font-mono uppercase text-slate-500">7D Unmitigated Friction Peak</span>
          <span className="text-xl font-bold font-mono text-rose-500 mt-1 block">
            {projectedPeak}
            <span className="text-xs text-slate-500 font-normal ml-1">/100</span>
          </span>
        </div>
        <div className="border border-slate-800/80 bg-[#0A0C10] p-3 col-span-2 sm:col-span-1">
          <span className="block text-[9px] font-mono uppercase text-slate-500">7D Optimized Decay Level</span>
          <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
            {projectedMin}
            <span className="text-xs text-slate-500 font-normal ml-1">/100</span>
          </span>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="h-64 w-full bg-[#0A0C10] border border-slate-800 p-2 relative">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 15, right: 15, left: -25, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748B"
              fontSize={10}
              fontFamily="JetBrains Mono"
              tickLine={false}
              axisLine={{ stroke: "#1E293B" }}
            />
            <YAxis
              stroke="#64748B"
              fontSize={10}
              fontFamily="JetBrains Mono"
              tickLine={false}
              axisLine={{ stroke: "#1E293B" }}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#0D1117] border border-slate-700 p-2.5 font-mono text-xs shadow-xl">
                      <p className="text-slate-400 font-bold mb-1.5 uppercase text-[10px]">
                        {payload[0].payload.date}
                      </p>
                      <div className="space-y-1 text-left">
                        <p className="text-rose-400 flex items-center gap-1.5 font-semibold">
                          <span className="h-1.5 w-1.5 bg-rose-500 inline-block"></span>
                          UNMANAGED COLDNESS: {payload[0].value}%
                        </p>
                        <p className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                          <span className="h-1.5 w-1.5 bg-emerald-500 inline-block"></span>
                          AI ENGAGED ACTION: {payload[1].value}%
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              verticalAlign="top"
              height={36}
              content={() => {
                return (
                  <div className="flex flex-wrap justify-end gap-x-4 gap-y-1 text-[10px] font-mono mb-2">
                    <span className="flex items-center gap-1.5 text-rose-400 font-bold">
                      <span className="h-0.5 w-4 bg-rose-500 border-t border-dashed inline-block"></span>
                      UNMANAGED (MANUAL SALES)
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <span className="h-1 w-4 bg-emerald-500 inline-block"></span>
                      AI ASSISTED AUTOMATION
                    </span>
                  </div>
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="unmanaged"
              stroke="#F43F5E"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={{ r: 2, strokeWidth: 1, stroke: "#F43F5E", fill: "#0A0C10" }}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="managed"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ r: 3, strokeWidth: 1, stroke: "#10B981", fill: "#10B981" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Insight Footer */}
      <div className="mt-4 flex items-start gap-2 bg-[#0A0C10] border border-slate-800/80 p-3 text-[11px] text-slate-400 text-left">
        {!agentActive ? (
          <>
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="font-mono uppercase text-[10px] leading-relaxed">
              <span className="text-amber-400 font-bold">Warning:</span> Manual follow-ups suffer from decay friction, showing aggregate coldness risk peaking at <span className="text-rose-400 font-bold">{projectedPeak}%</span>. Trigger the Autonomous Follow-Up agent to nurture contacts and drop decay rates.
            </div>
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="font-mono uppercase text-[10px] leading-relaxed">
              <span className="text-emerald-400 font-bold">AI Agent active:</span> Proactive WhatsApp templates generated and sent. Aggregate pipeline friction is predicted to remain minimal and stable at <span className="text-emerald-400 font-bold">{projectedMin}%</span>.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
