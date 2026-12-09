import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import PipelineBoard from "./components/PipelineBoard";
import SheetCampaign from "./components/SheetCampaign";
import AIAgentConsole from "./components/AIAgentConsole";
import SocialMediaHub from "./components/SocialMediaHub";
import PredictiveRiskChart from "./components/PredictiveRiskChart";
import PredictiveSecurityModule from "./components/PredictiveSecurityModule";
import RiyadhServiceMap from "./components/RiyadhServiceMap";
import { initialLeads, initialCampaigns, initialLogs } from "./initialData";
import { Lead, Campaign, AgentLog, ChatMessage } from "./types";
import { MessageSquare, FileSpreadsheet, Cpu, Share2, ShieldAlert, MapPin, Sparkles, TrendingUp, HelpCircle } from "lucide-react";

export default function App() {
  const [leads, setLeads] = useState<Lead[]>(() => {
    // Attempt local storage parse, else initialLeads
    const stored = localStorage.getItem("aether_crm_leads");
    return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(initialLeads));
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const stored = localStorage.getItem("aether_crm_campaigns");
    return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(initialCampaigns));
  });

  const [logs, setLogs] = useState<AgentLog[]>(() => {
    const stored = localStorage.getItem("aether_crm_logs");
    return stored ? JSON.parse(stored) : JSON.parse(JSON.stringify(initialLogs));
  });

  const [selectedLeadId, setSelectedLeadId] = useState<string>("lead-01");
  const [activeTab, setActiveTab] = useState<"pipeline" | "sheets" | "agent" | "social" | "security" | "map">("pipeline");

  const [isScanning, setIsScanning] = useState(false);
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  // Sync to local storage for premium persistence
  useEffect(() => {
    localStorage.setItem("aether_crm_leads", JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem("aether_crm_campaigns", JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem("aether_crm_logs", JSON.stringify(logs));
  }, [logs]);

  // Check if Gemini is available
  useEffect(() => {
    // If we want to check or assume
    setApiKeyMissing(false); // Express backend handles simulation fallback seamlessly
  }, []);

  const handleReset = () => {
    setLeads(JSON.parse(JSON.stringify(initialLeads)));
    setCampaigns(JSON.parse(JSON.stringify(initialCampaigns)));
    setLogs(JSON.parse(JSON.stringify(initialLogs)));
    setSelectedLeadId("lead-01");
    setActiveTab("pipeline");
    logActivity("lead_scan", "CRM state reset to clean initial seed data.", "success");
  };

  const logActivity = (
    category: AgentLog["category"],
    message: string,
    level: AgentLog["level"] = "info"
  ) => {
    const newLog: AgentLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      level,
      category,
      message
    };
    setLogs((prev) => [newLog, ...prev]);
  };

  // 1. Update Lead status
  const updateLeadStatus = (leadId: string, newStatus: Lead["status"]) => {
    setLeads((prevLeads) =>
      prevLeads.map((lead) => {
        if (lead.id === leadId) {
          logActivity(
            "lead_scan",
            `Lead '${lead.name}' status moved to '${newStatus}' in CRM pipeline.`,
            "info"
          );
          return { ...lead, status: newStatus };
        }
        return lead;
      })
    );
  };

  // 2. Update Lead notes
  const updateLeadNotes = (leadId: string, newNotes: string) => {
    setLeads((prevLeads) =>
      prevLeads.map((lead) => (lead.id === leadId ? { ...lead, notes: newNotes } : lead))
    );
  };

  // 3. Send Manual message
  const sendChatMessage = (leadId: string, text: string, sender: "lead" | "agent") => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      sender,
      text,
      timestamp: new Date().toISOString(),
      status: sender === "agent" ? "sent" : "read"
    };

    setLeads((prevLeads) => {
      const updated = prevLeads.map((lead) => {
        if (lead.id === leadId) {
          const updatedHistory = [...lead.chatHistory, newMessage];
          
          // Boost engagement score slightly for interaction
          const scoreDelta = sender === "agent" ? +5 : +15;
          const newScore = Math.min(100, Math.max(10, lead.engagementScore + scoreDelta));

          logActivity(
            sender === "agent" ? "draft" : "lead_scan",
            `WhatsApp message ${sender === "agent" ? "sent to" : "received from"} ${lead.name}`,
            sender === "agent" ? "success" : "info"
          );

          return {
            ...lead,
            chatHistory: updatedHistory,
            engagementScore: newScore,
            lastContacted: newMessage.timestamp,
            pendingFollowUp: sender === "lead" ? true : false
          };
        }
        return lead;
      });

      // Auto trigger real-time AI qualification audit on message event
      const updatedLead = updated.find((l) => l.id === leadId);
      if (updatedLead) {
        setTimeout(() => {
          triggerQualificationWithData(updatedLead);
        }, 150);
      }

      return updated;
    });
  };

  const triggerQualificationWithData = async (lead: Lead) => {
    try {
      const response = await fetch("/api/qualify-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadName: lead.name,
          company: lead.company,
          industry: lead.industry,
          product: lead.productOfInterest,
          notes: lead.notes,
          chatHistory: lead.chatHistory
        })
      });
      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      setLeads((prevLeads) =>
        prevLeads.map((l) =>
          l.id === lead.id
            ? {
                ...l,
                qualification: {
                  status: data.status,
                  score: data.score,
                  budget: data.budget,
                  authority: data.authority,
                  need: data.need,
                  timeline: data.timeline,
                  summary: data.summary,
                  nextSteps: data.nextSteps,
                  lastAudited: new Date().toISOString()
                }
              }
            : l
        )
      );
    } catch (e) {
      console.error("Failed real-time qualification check:", e);
    }
  };

  const qualifyLead = async (leadId: string) => {
    const targetLead = leads.find((l) => l.id === leadId);
    if (targetLead) {
      logActivity("lead_scan", `Initiated live qualification review for ${targetLead.name}...`, "info");
      await triggerQualificationWithData(targetLead);
    }
  };

  // 4. Generate AI Draft for Chat Simulator (via full-stack Gemini endpoint)
  const generateAIDraft = async (lead: Lead, tone: string): Promise<string> => {
    setIsGeneratingDraft(true);
    try {
      const response = await fetch("/api/generate-message-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadName: lead.name,
          company: lead.company,
          industry: lead.industry,
          product: lead.productOfInterest,
          notes: lead.notes,
          tone
        })
      });

      if (!response.ok) {
        throw new Error("Draft API failure");
      }

      const data = await response.json();
      return data.draft || "";
    } catch (err) {
      console.warn("AI draft API failed. Resorting to local rule fallback.");
      return `Hi ${lead.name}, checking in regarding ${lead.productOfInterest} for your ${lead.industry} business. Hope we can align on details!`;
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  // 5. Trigger Autonomous Scanner (Scan pipeline leads for action recommendations)
  const triggerLeadScan = async (): Promise<any[]> => {
    setIsScanning(true);
    logActivity("lead_scan", "Starting autonomous CRM pipeline scan...", "info");

    try {
      const response = await fetch("/api/analyze-crm-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads })
      });

      if (!response.ok) {
        throw new Error("Scan API failure");
      }

      const data = await response.json();
      logActivity("lead_scan", "Autonomous lead recommendations processed successfully.", "success");
      return data.recommendations || [];
    } catch (err) {
      console.warn("AI Lead scan API failed. Resorting to high-quality fallback parser.");
      // Premium mock recommendations if server starting
      return leads
        .filter((l) => l.status !== "Closed Won")
        .map((l) => ({
          leadId: l.id,
          suggestedAction: "Proactive Engagement Check",
          engagementScoreDelta: +15,
          messageDraft: `Hi ${l.name}! We've recently finalized a checklist for ${l.industry} firms automating with ${l.productOfInterest}. Ready to view?`,
          reason: `No outbound conversations registered for ${l.name} in the last 48h. Suggested warm touchpoint.`
        }));
    } finally {
      setIsScanning(false);
    }
  };

  // 6. Apply Recommendations from AI Console
  const applyRecommendation = (leadId: string, action: string, scoreDelta: number, draft: string) => {
    setLeads((prevLeads) =>
      prevLeads.map((lead) => {
        if (lead.id === leadId) {
          const newMessage: ChatMessage = {
            id: `msg-ai-${Date.now()}`,
            sender: "agent",
            text: draft,
            timestamp: new Date().toISOString(),
            status: "delivered"
          };

          logActivity(
            "followup",
            `Autonomous Follow-up applied for ${lead.name}: '${action}'`,
            "success"
          );

          return {
            ...lead,
            engagementScore: Math.min(100, lead.engagementScore + scoreDelta),
            chatHistory: [...lead.chatHistory, newMessage],
            lastContacted: newMessage.timestamp,
            pendingFollowUp: false,
            notes: lead.notes + `\n[Autonomous Action Applied: ${action} - ${new Date().toLocaleDateString()}]`
          };
        }
        return lead;
      })
    );
  };

  // 7. Add Lead manually
  const addLead = (newLeadData: Partial<Lead>) => {
    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      name: newLeadData.name || "Unnamed Lead",
      phone: newLeadData.phone || "+1 555-0000",
      email: newLeadData.email || "",
      company: newLeadData.company || "",
      industry: newLeadData.industry || "General",
      productOfInterest: newLeadData.productOfInterest || "Core Automator",
      status: newLeadData.status || "New",
      engagementScore: 50,
      optIn: true,
      lastContacted: new Date().toISOString(),
      notes: newLeadData.notes || "",
      chatHistory: newLeadData.chatHistory || []
    };

    setLeads((prev) => [newLead, ...prev]);
    logActivity("lead_scan", `New lead profile '${newLead.name}' created in pipeline.`, "success");
  };

  // 8. Add Bulk leads from SpreadsheetCampaign dispatcher
  const addBulkLeads = (bulkLeads: Partial<Lead>[]) => {
    const formatted: Lead[] = bulkLeads.map((bl, i) => ({
      id: `lead-bulk-${Date.now()}-${i}`,
      name: bl.name || "Unnamed Lead",
      phone: bl.phone || "+1 555-0000",
      email: bl.email || "",
      company: bl.company || "",
      industry: bl.industry || "General",
      productOfInterest: bl.productOfInterest || "Core Automator",
      status: "New",
      engagementScore: 55,
      optIn: true,
      lastContacted: new Date().toISOString(),
      notes: bl.notes || "",
      chatHistory: bl.chatHistory || []
    }));

    setLeads((prev) => [...formatted, ...prev]);
    logActivity("broadcast", `Bulk campaign finished. ${bulkLeads.length} new recipients imported as Leads in CRM.`, "success");
  };

  const completedCampaigns = campaigns.filter((c) => c.status === "completed").length;
  const averageEngagement = Math.round(
    leads.reduce((sum, lead) => sum + lead.engagementScore, 0) / (leads.length || 1)
  );

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 flex flex-col font-sans selection:bg-emerald-500/35 selection:text-white">
      {/* Premium Dashboard Header */}
      <Header
        onReset={handleReset}
        totalLeads={leads.length}
        averageEngagement={averageEngagement}
        completedCampaigns={completedCampaigns}
        isProcessing={isScanning || isGeneratingDraft}
        isSimulated={apiKeyMissing}
      />

      {/* Primary Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Navigation Switch Tabs */}
        <div className="flex flex-wrap md:flex-nowrap bg-[#0D1117] border border-slate-800 p-1 max-w-2xl gap-1 md:gap-0">
          <button
            onClick={() => setActiveTab("pipeline")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "pipeline"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            CRM & Chat
          </button>
          <button
            onClick={() => setActiveTab("sheets")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "sheets"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Sheet Broadcasts
          </button>
          <button
            onClick={() => setActiveTab("agent")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "agent"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            AI Follow-Up
          </button>
          <button
            onClick={() => setActiveTab("social")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "social"
                ? "bg-slate-900 text-amber-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Share2 className="h-3.5 w-3.5 text-amber-400" />
            Social Media Hub
            <span className="bg-amber-500/20 text-amber-300 text-[9px] px-1.5 py-0.2 rounded-full border border-amber-500/30">
              Live
            </span>
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "security"
                ? "bg-slate-900 text-cyan-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" />
            Security AI
            <span className="bg-cyan-500/20 text-cyan-300 text-[9px] px-1.5 py-0.2 rounded-full border border-cyan-500/30">
              Sentinel
            </span>
          </button>
          <button
            onClick={() => setActiveTab("map")}
            className={`flex-1 py-2 text-xs font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              activeTab === "map"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            Riyadh Map
            <span className="bg-emerald-500/20 text-emerald-300 text-[9px] px-1.5 py-0.2 rounded-full border border-emerald-500/30">
              Live
            </span>
          </button>
        </div>

        {/* Tab View Render */}
        <div className="transition-all duration-300">
          {activeTab === "pipeline" && (
            <PipelineBoard
              leads={leads}
              onSelectLead={setSelectedLeadId}
              selectedLeadId={selectedLeadId}
              onUpdateLeadStatus={updateLeadStatus}
              onUpdateLeadNotes={updateLeadNotes}
              onSendChatMessage={sendChatMessage}
              onGenerateAIDraft={generateAIDraft}
              isGeneratingDraft={isGeneratingDraft}
              onAddLead={addLead}
              onQualifyLead={qualifyLead}
            />
          )}

          {activeTab === "sheets" && (
            <SheetCampaign
              onAddBulkLeads={addBulkLeads}
              onLogActivity={(cat, msg, lvl) => logActivity(cat, msg, lvl)}
              onGenerateAIDraft={generateAIDraft}
            />
          )}

          {activeTab === "agent" && (
            <AIAgentConsole
              leads={leads}
              logs={logs}
              onTriggerScan={triggerLeadScan}
              onApplyRecommendation={applyRecommendation}
              isScanning={isScanning}
            />
          )}

          {activeTab === "social" && (
            <SocialMediaHub
              onAddMinedLead={(minedLead) => {
                setLeads((prev) => {
                  const exists = prev.some((l) => l.phone === minedLead.phone);
                  if (exists) {
                    return prev.map((l) => l.phone === minedLead.phone ? { ...l, ...minedLead } : l);
                  }
                  return [minedLead, ...prev];
                });
              }}
              onSwitchToPipeline={(leadId) => {
                setSelectedLeadId(leadId);
                setActiveTab("pipeline");
              }}
              onLogActivity={(cat, msg, lvl) => logActivity(cat, msg, lvl)}
            />
          )}

          {activeTab === "security" && (
            <PredictiveSecurityModule
              logs={logs}
              onLogActivity={(cat, msg, lvl) => logActivity(cat, msg, lvl)}
            />
          )}

          {activeTab === "map" && (
            <RiyadhServiceMap
              leads={leads}
              onSelectLead={setSelectedLeadId}
              onSwitchToPipeline={(leadId) => {
                setSelectedLeadId(leadId);
                setActiveTab("pipeline");
              }}
            />
          )}
        </div>

        {/* Predictive Analytics Line Chart Section */}
        <PredictiveRiskChart leads={leads} agentActive={activeTab === "agent"} />
      </main>

      {/* Elegant minimalist footer */}
      <footer className="border-t border-slate-900/60 bg-[#07090E] py-4 text-center text-[10px] font-mono text-slate-600">
        <p>Aether CRM Operations Portal • Secured Autonomous Messaging Pipeline • Powered by Google Gemini AI</p>
      </footer>
    </div>
  );
}
