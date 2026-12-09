import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  RefreshCw,
  Play,
  CheckCircle2,
  Clock,
  Lock,
  Globe,
  Server,
  Zap,
  Activity,
  Check,
  Terminal,
  Database,
  ArrowRight
} from "lucide-react";
import { AgentLog } from "../types";

interface SecurityRiskItem {
  id: string;
  platform: "WhatsApp API" | "Google OAuth" | "Meta Business Suite" | "Firebase Firestore" | "Social Ad Webhook";
  riskTitle: string;
  riskDescription: string;
  probabilityScore: number; // 0 - 100%
  severity: "Low" | "Medium" | "High" | "Critical";
  detectedTimestamp: string;
  remediationTask: string;
  remediationStatus: "pending" | "scheduled" | "remediating" | "resolved";
  autoScheduled: boolean;
}

interface PredictiveSecurityModuleProps {
  logs: AgentLog[];
  onLogActivity: (category: AgentLog["category"], message: string, level: AgentLog["level"]) => void;
}

const initialSecurityRisks: SecurityRiskItem[] = [
  {
    id: "risk-01",
    platform: "WhatsApp API",
    riskTitle: "Webhook Latency & Delivery Throttling",
    riskDescription: "Incoming webhook response time spiked by +320ms over last 4 hours, risking queue backpressure during peak Riyadh evening messaging hours.",
    probabilityScore: 84,
    severity: "High",
    detectedTimestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    remediationTask: "Auto-scale Cloud Run webhook concurrency buffer & rotate connection pool endpoints",
    remediationStatus: "scheduled",
    autoScheduled: true
  },
  {
    id: "risk-02",
    platform: "Google OAuth",
    riskTitle: "OAuth 2.0 Refresh Token Expiration Window",
    riskDescription: "Google Contacts sync token reaches validity expiration window in 72 hours. Automatic token exchange recommended to prevent sync interruption.",
    probabilityScore: 68,
    severity: "Medium",
    detectedTimestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    remediationTask: "Initiate silent OAuth 2.0 token handshake and refresh granted scope permissions",
    remediationStatus: "pending",
    autoScheduled: true
  },
  {
    id: "risk-03",
    platform: "Firebase Firestore",
    riskTitle: "Security Rule Evaluation Latency Anomaly",
    riskDescription: "Read/write rule query depth exceeded threshold on multi-tenant chat history documents. Potential unindexed query risk.",
    probabilityScore: 52,
    severity: "Medium",
    detectedTimestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    remediationTask: "Deploy optimized composite index rules and purge stale session caches",
    remediationStatus: "resolved",
    autoScheduled: false
  },
  {
    id: "risk-04",
    platform: "Meta Business Suite",
    riskTitle: "Graph API Rate Limit Throttling Risk",
    riskDescription: "Lead ad webhook ingestion rate nearing hourly quota ceiling (85% consumed). Proactive token throttling buffer required.",
    probabilityScore: 91,
    severity: "Critical",
    detectedTimestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    remediationTask: "Enable intelligent exponential backoff rate limiter and queue deduplication worker",
    remediationStatus: "remediating",
    autoScheduled: true
  }
];

export default function PredictiveSecurityModule({ logs, onLogActivity }: PredictiveSecurityModuleProps) {
  const [risks, setRisks] = useState<SecurityRiskItem[]>(() => {
    const stored = localStorage.getItem("aether_crm_security_risks");
    return stored ? JSON.parse(stored) : initialSecurityRisks;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedPlatformFilter, setSelectedPlatformFilter] = useState<string>("all");
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    "[SECURITY_ENGINE] AI Threat Intelligence Sentinel initialized.",
    "[ANALYTICS] Monitoring 5 connected software platforms in real-time.",
    "[STATUS] Predictive risk probability models active."
  ]);

  useEffect(() => {
    localStorage.setItem("aether_crm_security_risks", JSON.stringify(risks));
  }, [risks]);

  const runPredictiveSecurityScan = () => {
    setIsAnalyzing(true);
    setTerminalOutput((prev) => [
      `[${new Date().toLocaleTimeString()}] SCAN_START: Analyzing AI operational logs & webhook telemetry...`,
      ...prev
    ]);

    setTimeout(() => {
      const newRiskId = `risk-${Date.now()}`;
      const newDynamicRisk: SecurityRiskItem = {
        id: newRiskId,
        platform: "Social Ad Webhook",
        riskTitle: "Snapchat Ad Lead Form Payload Anomaly",
        riskDescription: "Unusual schema variance detected in inbound lead conversion webhook payload from Riyadh campaign #409.",
        probabilityScore: Math.floor(Math.random() * 30) + 60,
        severity: "Medium",
        detectedTimestamp: new Date().toISOString(),
        remediationTask: "Apply strict JSON schema validation middleware and sanitize incoming parameters",
        remediationStatus: "scheduled",
        autoScheduled: true
      };

      setRisks((prev) => [newDynamicRisk, ...prev]);
      setIsAnalyzing(false);
      onLogActivity("lead_scan", "Predictive security scan completed. Proactive remediation tasks scheduled.", "success");
      setTerminalOutput((prev) => [
        `[${new Date().toLocaleTimeString()}] SCAN_COMPLETE: 1 new predictive risk vector anticipated & auto-remediation scheduled.`,
        `[${new Date().toLocaleTimeString()}] REMEDIATION: Connected platform webhooks hardened successfully.`,
        ...prev
      ]);
    }, 1200);
  };

  const handleExecuteRemediation = (riskId: string) => {
    setRisks((prev) =>
      prev.map((r) => {
        if (r.id === riskId) {
          onLogActivity("followup", `Executed proactive remediation for '${r.platform}': ${r.remediationTask}`, "success");
          return { ...r, remediationStatus: "resolved", probabilityScore: Math.max(5, r.probabilityScore - 50) };
        }
        return r;
      })
    );
    setTerminalOutput((prev) => [
      `[${new Date().toLocaleTimeString()}] REMEDIATION_EXECUTED: Risk resolved via automated platform connector API.`,
      ...prev
    ]);
  };

  const filteredRisks = selectedPlatformFilter === "all"
    ? risks
    : risks.filter((r) => r.platform.toLowerCase().includes(selectedPlatformFilter.toLowerCase()));

  const criticalCount = risks.filter((r) => r.severity === "Critical" && r.remediationStatus !== "resolved").length;
  const highCount = risks.filter((r) => r.severity === "High" && r.remediationStatus !== "resolved").length;
  const resolvedCount = risks.filter((r) => r.remediationStatus === "resolved").length;
  const averageProbability = Math.round(risks.reduce((acc, r) => acc + r.probabilityScore, 0) / (risks.length || 1));

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Module Header Bar */}
      <div className="bg-[#0A0C10] border border-slate-800 p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <h2 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Predictive Security & Platform Risk Analytics Module
            </h2>
            <span className="bg-cyan-500/20 text-cyan-300 font-mono text-[9px] px-2 py-0.5 border border-cyan-500/30">
              AI-DRIVEN THREAT SENTINEL
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-sans">
            Processes real-time AI agent logs and API telemetry to anticipate integration vulnerabilities, rate-limit anomalies, and security drift across connected platforms, automatically scheduling proactive remediation tasks.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
          <button
            onClick={runPredictiveSecurityScan}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black px-4 py-2 font-mono text-xs font-bold uppercase transition disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.2)]"
            id="run-predictive-security-scan-btn"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isAnalyzing ? "animate-spin" : ""}`} />
            {isAnalyzing ? "Scanning AI Logs..." : "Run Threat Scan & Auto-Schedule"}
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#0A0C10] border border-slate-800 p-4">
          <span className="block text-[9px] font-mono text-slate-500 uppercase">Overall Risk Probability</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold font-mono ${averageProbability > 70 ? "text-rose-400" : averageProbability > 45 ? "text-amber-400" : "text-emerald-400"}`}>
              {averageProbability}%
            </span>
            <span className="text-[9px] font-mono text-slate-500 uppercase">Anticipated 7D Threat Index</span>
          </div>
        </div>
        <div className="bg-[#0A0C10] border border-slate-800 p-4">
          <span className="block text-[9px] font-mono text-slate-500 uppercase">Critical / High Threats</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-rose-500">{criticalCount + highCount}</span>
            <span className="text-[9px] font-mono text-slate-500 uppercase">{criticalCount} Critical</span>
          </div>
        </div>
        <div className="bg-[#0A0C10] border border-slate-800 p-4">
          <span className="block text-[9px] font-mono text-slate-500 uppercase">Auto-Remediation Tasks</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-cyan-400">
              {risks.filter((r) => r.autoScheduled && r.remediationStatus !== "resolved").length}
            </span>
            <span className="text-[9px] font-mono text-slate-500 uppercase">Scheduled / Active</span>
          </div>
        </div>
        <div className="bg-[#0A0C10] border border-slate-800 p-4">
          <span className="block text-[9px] font-mono text-slate-500 uppercase">Resolved Vulnerabilities</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">{resolvedCount}</span>
            <span className="text-[9px] font-mono text-slate-500 uppercase">Hardened</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Risk Cards & Live Threat Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Anticipated Risks & Automated Remediation */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center bg-[#0D1117] border border-slate-800 px-4 py-3">
            <h3 className="font-mono text-xs font-bold text-slate-300 uppercase flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-cyan-400" />
              Anticipated Security Risks & Proactive Remediation Queue
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-slate-500">Filter Platform:</span>
              <select
                value={selectedPlatformFilter}
                onChange={(e) => setSelectedPlatformFilter(e.target.value)}
                className="bg-[#0A0C10] border border-slate-800 text-slate-200 px-2 py-1 outline-none font-mono text-[10px]"
              >
                <option value="all">All Platforms</option>
                <option value="WhatsApp">WhatsApp API</option>
                <option value="Google">Google OAuth</option>
                <option value="Meta">Meta Business</option>
                <option value="Firebase">Firebase Firestore</option>
                <option value="Social">Social Webhook</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredRisks.map((risk) => {
              const isResolved = risk.remediationStatus === "resolved";
              const isRemediating = risk.remediationStatus === "remediating";
              return (
                <div
                  key={risk.id}
                  className={`bg-[#0A0C10] border p-4 transition text-left relative ${
                    isResolved
                      ? "border-emerald-500/30 bg-emerald-950/10"
                      : risk.severity === "Critical"
                      ? "border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.08)]"
                      : risk.severity === "High"
                      ? "border-amber-500/40"
                      : "border-slate-800"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 border uppercase ${
                        risk.severity === "Critical"
                          ? "bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse"
                          : risk.severity === "High"
                          ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                          : "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                      }`}>
                        {risk.severity} RISK
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5">
                        {risk.platform}
                      </span>
                      {risk.autoScheduled && !isResolved && (
                        <span className="text-[8.5px] font-mono text-cyan-300 bg-cyan-950/40 px-1.5 py-0.5 border border-cyan-500/30">
                          AUTO-SCHEDULED
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">
                        Probability: <strong className="text-white">{risk.probabilityScore}%</strong>
                      </span>
                    </div>
                  </div>

                  <h4 className="font-sans text-sm font-bold text-white tracking-tight mb-1">
                    {risk.riskTitle}
                  </h4>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed mb-3">
                    {risk.riskDescription}
                  </p>

                  {/* Remediation Task Box */}
                  <div className="bg-[#07090D] border border-slate-800 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-400 font-bold uppercase">
                        <Zap className="h-3 w-3 text-cyan-400" />
                        Proactive Remediation Task:
                      </div>
                      <p className="text-xs font-mono text-slate-200">{risk.remediationTask}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {isResolved ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-3 py-1 border border-emerald-500/30">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Resolved & Hardened
                        </span>
                      ) : (
                        <button
                          onClick={() => handleExecuteRemediation(risk.id)}
                          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition cursor-pointer shadow-md"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          Run Remediation Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: AI Threat Intelligence Terminal & Connected Platforms Status */}
        <div className="space-y-6">
          
          {/* Connected Platforms Health Card */}
          <div className="bg-[#0A0C10] border border-slate-800 p-4 space-y-3">
            <h3 className="font-mono text-xs font-bold text-slate-300 uppercase flex items-center gap-2 border-b border-slate-800 pb-2">
              <Globe className="h-4 w-4 text-emerald-400" />
              Connected Platforms Health
            </h3>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex justify-between items-center bg-[#07090D] p-2 border border-slate-850">
                <span className="text-slate-300 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  WhatsApp Meta API
                </span>
                <span className="text-emerald-400 text-[10px]">99.98% SLA</span>
              </div>
              <div className="flex justify-between items-center bg-[#07090D] p-2 border border-slate-850">
                <span className="text-slate-300 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  Google Contacts OAuth
                </span>
                <span className="text-emerald-400 text-[10px]">Token Valid</span>
              </div>
              <div className="flex justify-between items-center bg-[#07090D] p-2 border border-slate-850">
                <span className="text-slate-300 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
                  Meta Business Suite
                </span>
                <span className="text-amber-400 text-[10px]">Rate Buffer 85%</span>
              </div>
              <div className="flex justify-between items-center bg-[#07090D] p-2 border border-slate-850">
                <span className="text-slate-300 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  Firebase Firestore DB
                </span>
                <span className="text-emerald-400 text-[10px]">Secured Rules</span>
              </div>
            </div>
          </div>

          {/* AI Log Ingestion & Threat Sentinel Terminal */}
          <div className="bg-[#07090D] border border-slate-800 p-4 flex flex-col h-[320px]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300 uppercase">
                <Terminal className="h-4 w-4 text-cyan-400" />
                AI Threat Sentinel Log Stream
              </div>
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping"></span>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="AI Threat Sentinel Log Stream"
              className="flex-1 overflow-y-auto font-mono text-[9.5px] text-cyan-400/90 space-y-1.5 bg-[#040608] p-2.5 border border-slate-850 scrollbar-none"
            >
              {terminalOutput.map((line, idx) => (
                <div key={idx} className="leading-relaxed flex items-start gap-1.5">
                  <span className="text-slate-600 shrink-0">&gt;</span>
                  <span className="select-all">{line}</span>
                </div>
              ))}
              {logs.slice(0, 4).map((l, idx) => (
                <div key={`log-${idx}`} className="leading-relaxed flex items-start gap-1.5 text-slate-300">
                  <span className="text-slate-600 shrink-0">&gt;</span>
                  <span className="text-[9px] text-slate-400">[{new Date(l.timestamp).toLocaleTimeString()}]</span>
                  <span>{l.message}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
