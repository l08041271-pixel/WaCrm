import React, { useState, useEffect } from "react";
import {
  User,
  Building,
  Mail,
  Phone,
  MessageSquare,
  Sparkles,
  Send,
  Check,
  Plus,
  HelpCircle,
  FileText,
  Clock,
  ThumbsUp,
  X,
  Target,
  ShieldCheck,
  Coins,
  TrendingUp,
  AlertTriangle,
  Award,
  ArrowRight,
  Bookmark,
  Star,
  Trash2,
  Edit3,
  Search,
  Filter,
  Copy,
  CheckCircle2,
  Download,
  Upload,
  Users,
  CalendarDays
} from "lucide-react";
import { Lead, ChatMessage, WhatsAppTemplate } from "../types";
import { initialTemplates } from "../initialData";
import GoogleContactsIntegration from "./GoogleContactsIntegration";
import TemplateManagerDrawer, { replaceDynamicPlaceholders } from "./TemplateManagerDrawer";
import LeadCalendar from "./LeadCalendar";
import { loadEventsFromStore, EVENT_STORE_CHANGE_EVENT } from "../lib/eventStore";

interface PipelineBoardProps {
  leads: Lead[];
  onSelectLead: (leadId: string) => void;
  selectedLeadId: string;
  onUpdateLeadStatus: (leadId: string, newStatus: Lead["status"]) => void;
  onUpdateLeadNotes: (leadId: string, newNotes: string) => void;
  onSendChatMessage: (leadId: string, text: string, sender: "lead" | "agent") => void;
  onGenerateAIDraft: (lead: Lead, tone: string) => Promise<string>;
  isGeneratingDraft: boolean;
  onAddLead: (lead: Partial<Lead>) => void;
  onQualifyLead?: (leadId: string) => Promise<void>;
}

const STAGES: Lead["status"][] = ["New", "Contacted", "Proposal", "Negotiation", "Closed Won"];

function getRelativeTimeString(timestampStr: string): string {
  if (!timestampStr) return "Recently";
  const now = Date.now();
  const past = new Date(timestampStr).getTime();
  if (isNaN(past)) return timestampStr;

  const diffMs = now - past;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 45) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${Math.floor(diffMonths / 12)}y ago`;
}

function getLeadLastMessageTime(lead: Lead): string {
  let ts = lead.lastContacted;
  if (lead.chatHistory && lead.chatHistory.length > 0) {
    const lastMsg = lead.chatHistory[lead.chatHistory.length - 1];
    if (lastMsg && lastMsg.timestamp) {
      ts = lastMsg.timestamp;
    }
  }
  return getRelativeTimeString(ts);
}

export default function PipelineBoard({
  leads,
  onSelectLead,
  selectedLeadId,
  onUpdateLeadStatus,
  onUpdateLeadNotes,
  onSendChatMessage,
  onGenerateAIDraft,
  isGeneratingDraft,
  onAddLead,
  onQualifyLead
}: PipelineBoardProps) {
  const [activeTab, setActiveTab] = useState<"pipeline" | "add-lead" | "google-contacts">("pipeline");
  const [rightPanelTab, setRightPanelTab] = useState<"chat" | "qualify" | "templates" | "calendar">("chat");
  const [calendarEvents, setCalendarEvents] = useState(() => loadEventsFromStore());

  useEffect(() => {
    const handleStoreChange = (e: any) => {
      if (e.detail) {
        setCalendarEvents(e.detail);
      } else {
        setCalendarEvents(loadEventsFromStore());
      }
    };
    window.addEventListener(EVENT_STORE_CHANGE_EVENT, handleStoreChange);
    return () => {
      window.removeEventListener(EVENT_STORE_CHANGE_EVENT, handleStoreChange);
    };
  }, []);

  const [isQualifying, setIsQualifying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [selectedTone, setSelectedTone] = useState("professional");
  const [draftedMessage, setDraftedMessage] = useState("");

  // Templates state & persistence
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>(() => {
    const saved = localStorage.getItem("aether_wa_templates");
    return saved ? JSON.parse(saved) : initialTemplates;
  });

  const [isTemplateDrawerOpen, setIsTemplateDrawerOpen] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<string>("All");
  const [templateSearch, setTemplateSearch] = useState("");
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [isTemplateDropdownOpen, setIsTemplateDropdownOpen] = useState(false);

  // Add/Edit template modal state
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState("");
  const [tplCategory, setTplCategory] = useState<WhatsAppTemplate["category"]>("Booking");
  const [tplText, setTplText] = useState("");
  const [tplFavorite, setTplFavorite] = useState(true);
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);

  // Sync templates to localStorage
  useEffect(() => {
    localStorage.setItem("aether_wa_templates", JSON.stringify(templates));
  }, [templates]);

  // Add Lead form state
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadPhone, setNewLeadPhone] = useState("");
  const [newLeadEmail, setNewLeadEmail] = useState("");
  const [newLeadCompany, setNewLeadCompany] = useState("");
  const [newLeadIndustry, setNewLeadIndustry] = useState("");
  const [newLeadProduct, setNewLeadProduct] = useState("");
  const [newLeadStatus, setNewLeadStatus] = useState<Lead["status"]>("New");
  const [newLeadNotes, setNewLeadNotes] = useState("");

  const activeLead = leads.find((l) => l.id === selectedLeadId) || leads[0];

  const formatTemplateText = (text: string, lead?: Lead) => {
    return replaceDynamicPlaceholders(text, lead);
  };

  const handleApplyTemplate = (tpl: WhatsAppTemplate) => {
    if (!activeLead) return;
    const formatted = formatTemplateText(tpl.text, activeLead);
    setReplyText(formatted);

    setTemplates((prev) =>
      prev.map((t) =>
        t.id === tpl.id
          ? { ...t, usageCount: t.usageCount + 1, lastUsed: new Date().toISOString() }
          : t
      )
    );

    setRightPanelTab("chat");
    setIsTemplateDropdownOpen(false);
  };

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
    );
  };

  const handleDeleteTemplate = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenCreateTemplate = (initialContent: string = "") => {
    setEditingTemplateId(null);
    setTplTitle("");
    setTplCategory("Booking");
    setTplText(initialContent);
    setTplFavorite(true);
    setIsEditingTemplate(true);
  };

  const handleOpenEditTemplate = (tpl: WhatsAppTemplate, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingTemplateId(tpl.id);
    setTplTitle(tpl.title);
    setTplCategory(tpl.category);
    setTplText(tpl.text);
    setTplFavorite(tpl.isFavorite);
    setIsEditingTemplate(true);
  };

  const handleSaveTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplTitle.trim() || !tplText.trim()) return;

    if (editingTemplateId) {
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === editingTemplateId
            ? {
                ...t,
                title: tplTitle.trim(),
                category: tplCategory,
                text: tplText.trim(),
                isFavorite: tplFavorite
              }
            : t
        )
      );
    } else {
      const newTpl: WhatsAppTemplate = {
        id: `tpl-${Date.now()}`,
        title: tplTitle.trim(),
        category: tplCategory,
        text: tplText.trim(),
        isFavorite: tplFavorite,
        usageCount: 0,
        lastUsed: new Date().toISOString()
      };
      setTemplates((prev) => [newTpl, ...prev]);
    }

    setIsEditingTemplate(false);
    setEditingTemplateId(null);
    setTplTitle("");
    setTplText("");
  };

  const handleCopyTemplateText = (tpl: WhatsAppTemplate, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const formatted = activeLead ? formatTemplateText(tpl.text, activeLead) : tpl.text;
    navigator.clipboard.writeText(formatted);
    setCopiedTemplateId(tpl.id);
    setTimeout(() => setCopiedTemplateId(null), 2000);
  };

  const handleInsertTag = (tag: string) => {
    setTplText((prev) => prev + ` {{${tag}}}`);
  };

  const handleExportTemplates = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(templates, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `whatsapp-templates-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportTemplates = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          setTemplates((prev) => {
            const existingIds = new Set(prev.map((t) => t.id));
            const validImported: WhatsAppTemplate[] = parsed
              .filter((t: any) => t && (t.title || t.text))
              .map((t: any, idx: number) => ({
                id: t.id && !existingIds.has(t.id) ? String(t.id) : `tpl-imp-${Date.now()}-${idx}`,
                title: String(t.title || "Imported Snippet"),
                category: ["Booking", "Pricing", "Location", "Follow-up", "General"].includes(t.category)
                  ? t.category
                  : "General",
                text: String(t.text || ""),
                isFavorite: Boolean(t.isFavorite),
                usageCount: typeof t.usageCount === "number" ? t.usageCount : 0,
                lastUsed: t.lastUsed || new Date().toISOString()
              }));
            return [...validImported, ...prev];
          });
        }
      } catch (err) {
        console.error("Failed to parse imported WhatsApp templates JSON file", err);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const filteredTemplates = templates.filter((t) => {
    const matchesCategory = templateCategory === "All" || t.category === templateCategory;
    const matchesFavorites = !showOnlyFavorites || t.isFavorite;
    const matchesSearch =
      t.title.toLowerCase().includes(templateSearch.toLowerCase()) ||
      t.text.toLowerCase().includes(templateSearch.toLowerCase());
    return matchesCategory && matchesFavorites && matchesSearch;
  });

  const favoriteTemplates = templates.filter((t) => t.isFavorite);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeLead) return;
    onSendChatMessage(activeLead.id, replyText, "agent");
    setReplyText("");
    setDraftedMessage("");

    // Simulate auto-delivered & read double-checks
    setTimeout(() => {
      // Small trigger of receiving a reply is simulated elsewhere
    }, 1500);
  };

  const handleReceiveMockReply = () => {
    if (!activeLead) return;
    const mockReplies = [
      "Thanks! That sounds interesting. Can you send me a calendar link?",
      "Can we do a quick call instead? Here is my direct number.",
      "Got it. What are the setup costs for 5 active sheets?",
      "Yes, let's schedule a Zoom walkthrough tomorrow afternoon.",
      "Excellent copy, is this automated by an AI agent?"
    ];
    const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];
    onSendChatMessage(activeLead.id, randomReply, "lead");
  };

  const handleApplyDraft = () => {
    if (draftedMessage) {
      setReplyText(draftedMessage);
    }
  };

  const handleAIDraftRequest = async () => {
    if (!activeLead) return;
    const draft = await onGenerateAIDraft(activeLead, selectedTone);
    setDraftedMessage(draft);
  };

  const handleForceQualify = async () => {
    if (!activeLead || !onQualifyLead) return;
    setIsQualifying(true);
    try {
      await onQualifyLead(activeLead.id);
    } catch (e) {
      console.error(e);
    } finally {
      setIsQualifying(false);
    }
  };

  const submitNewLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadPhone) return;

    onAddLead({
      name: newLeadName,
      phone: newLeadPhone,
      email: newLeadEmail,
      company: newLeadCompany,
      industry: newLeadIndustry,
      productOfInterest: newLeadProduct,
      status: newLeadStatus,
      engagementScore: 50,
      optIn: true,
      notes: newLeadNotes,
      chatHistory: [
        {
          id: `msg-init-${Date.now()}`,
          sender: "agent",
          text: `Hi ${newLeadName}, thanks for connecting. Let us know how we can assist with ${newLeadProduct || "our services"} today!`,
          timestamp: new Date().toISOString(),
          status: "delivered"
        }
      ]
    });

    // Reset fields & swap tab
    setNewLeadName("");
    setNewLeadPhone("");
    setNewLeadEmail("");
    setNewLeadCompany("");
    setNewLeadIndustry("");
    setNewLeadProduct("");
    setNewLeadStatus("New");
    setNewLeadNotes("");
    setActiveTab("pipeline");
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    if (score >= 50) return "text-blue-400 border-blue-500/30 bg-blue-500/10";
    return "text-slate-400 border-slate-700 bg-slate-800/40";
  };

  const getSocialSourceTag = (notes: string, company: string) => {
    const text = `${notes || ""} ${company || ""}`.toLowerCase();
    if (text.includes("snapchat")) return { label: "Snapchat", color: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10" };
    if (text.includes("instagram")) return { label: "Instagram", color: "text-pink-400 border-pink-500/30 bg-pink-500/10" };
    if (text.includes("tiktok")) return { label: "TikTok", color: "text-teal-400 border-teal-500/30 bg-teal-500/10" };
    if (text.includes("google maps") || text.includes("gmaps")) return { label: "Maps", color: "text-blue-400 border-blue-500/30 bg-blue-500/10" };
    if (text.includes("twitter") || text.includes("x ad") || text.includes("x/twitter") || text.includes("x promoted") || text.includes("x inq")) return { label: "X", color: "text-slate-300 border-slate-500/30 bg-slate-500/10" };
    if (text.includes("facebook") || text.includes("meta")) return { label: "Facebook", color: "text-indigo-400 border-indigo-500/30 bg-indigo-500/10" };
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="crm-pipeline-container">
      {/* LEFT & CENTER BOARDS: pipeline cards */}
      <div className="lg:col-span-2 flex flex-col">
        {/* Tab Headers */}
        <div className="flex items-center justify-between border-b border-slate-800 mb-5 flex-wrap gap-2">
          <div className="flex">
            <button
              onClick={() => setActiveTab("pipeline")}
              className={`px-5 py-2 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition ${
                activeTab === "pipeline"
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              Sales Pipeline Board
            </button>
            <button
              onClick={() => setActiveTab("add-lead")}
              className={`px-5 py-2 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "add-lead"
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Add New Lead
            </button>
            <button
              onClick={() => setActiveTab("google-contacts")}
              className={`px-5 py-2 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "google-contacts"
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Google Contacts Integration
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsTemplateDrawerOpen(true)}
            className="px-3.5 py-1.5 text-xs font-mono font-bold tracking-wider uppercase bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/40 transition flex items-center gap-2 shadow-sm rounded-xs mb-1"
            title="Open WhatsApp Outreach Template Manager Drawer with Auto-Suggest"
          >
            <Bookmark className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            Template Manager
            <span className="bg-amber-500/25 text-amber-300 text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded-full border border-amber-500/40 flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5 text-amber-400" />
              {templates.length}
            </span>
          </button>
        </div>

        {activeTab === "pipeline" ? (
          /* Kanban Board Scrollable Container */
          <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            <div className="flex gap-4 min-w-[760px] h-[550px]">
              {STAGES.map((stage) => {
                const stageLeads = leads.filter((l) => l.status === stage);
                return (
                  <div key={stage} className="flex-1 bg-[#0A0C10] border border-slate-800 p-3 flex flex-col">
                    {/* Stage Header */}
                    <div className="flex justify-between items-center mb-3 border-b border-slate-800/60 pb-2">
                      <span className="font-mono text-[10px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                        {stage}
                      </span>
                      <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-900 border border-slate-800 px-1.5 py-0.5">
                        {stageLeads.length}
                      </span>
                    </div>

                    {/* Cards Stack */}
                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-slate-850 scrollbar-track-transparent">
                      {stageLeads.length === 0 ? (
                        <div className="h-20 border border-dashed border-slate-800/50 flex items-center justify-center">
                          <span className="text-[10px] text-slate-600 font-mono">NO LEADS</span>
                        </div>
                      ) : (
                        stageLeads.map((lead) => {
                          const isSelected = lead.id === selectedLeadId;
                          return (
                            <div
                              key={lead.id}
                              onClick={() => onSelectLead(lead.id)}
                              className={`p-3 border transition cursor-pointer text-left relative ${
                                isSelected
                                  ? "border-emerald-500 bg-emerald-950/10 shadow-[0_0_12px_rgba(16,185,129,0.05)]"
                                  : "border-slate-800 hover:border-slate-700 bg-[#0D1117]/80 hover:bg-[#0D1117]"
                              }`}
                            >
                              {/* Opt-in & Notification Indicator */}
                              {lead.pendingFollowUp && (
                                <span className="absolute top-2 right-2 flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                </span>
                              )}

                              <div className="flex items-center justify-between gap-1">
                                <h4 className="text-xs font-bold text-white tracking-tight truncate">{lead.name}</h4>
                                {(() => {
                                  const soc = getSocialSourceTag(lead.notes, lead.company);
                                  return soc ? (
                                    <span className={`text-[8px] font-mono font-bold px-1 py-0.2 border shrink-0 ${soc.color}`}>
                                      {soc.label}
                                    </span>
                                  ) : null;
                                })()}
                              </div>
                              <p className="text-[10px] text-slate-400 mt-0.5 truncate uppercase font-mono tracking-wider">
                                {lead.company}
                              </p>

                              <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-800/80 text-[8.5px] font-mono">
                                <div className="flex items-center gap-1 text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 border border-emerald-500/30 rounded-xs" title="Last message time">
                                  <Clock className="h-2.5 w-2.5 text-emerald-400 shrink-0" />
                                  <span className="font-bold tracking-tight">{getLeadLastMessageTime(lead)}</span>
                                </div>
                                <span className={`px-1.5 py-0.5 border ${getScoreColor(lead.engagementScore)}`}>
                                  ENG: {lead.engagementScore}%
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === "add-lead" ? (
          /* Add Lead View */
          <form onSubmit={submitNewLead} className="border border-slate-800 bg-[#0D1117] p-5 space-y-4 max-w-xl">
            <h3 className="font-mono text-xs font-bold text-emerald-400 uppercase tracking-widest border-b border-slate-800 pb-2">
              Add New Lead Profile
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Jane Smith"
                  value={newLeadName}
                  onChange={(e) => setNewLeadName(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">WhatsApp / Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., +1 555-0100"
                  value={newLeadPhone}
                  onChange={(e) => setNewLeadPhone(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Company Name</label>
                <input
                  type="text"
                  placeholder="E.g., Apex Corp"
                  value={newLeadCompany}
                  onChange={(e) => setNewLeadCompany(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Email Address</label>
                <input
                  type="email"
                  placeholder="E.g., jane@apex.com"
                  value={newLeadEmail}
                  onChange={(e) => setNewLeadEmail(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1 col-span-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Industry</label>
                <input
                  type="text"
                  placeholder="E.g., E-Commerce"
                  value={newLeadIndustry}
                  onChange={(e) => setNewLeadIndustry(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Product Solution</label>
                <input
                  type="text"
                  placeholder="E.g., Support Bot"
                  value={newLeadProduct}
                  onChange={(e) => setNewLeadProduct(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="block text-[10px] font-mono uppercase text-slate-400">Initial Stage</label>
                <select
                  value={newLeadStatus}
                  onChange={(e) => setNewLeadStatus(e.target.value as Lead["status"])}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-mono uppercase text-slate-400">Lead Context & Pain Points</label>
              <textarea
                placeholder="Enter requirements, sales obstacles, or target follow-up strategies..."
                value={newLeadNotes}
                onChange={(e) => setNewLeadNotes(e.target.value)}
                rows={3}
                className="w-full bg-[#0A0C10] border border-slate-800 text-xs px-3 py-2 text-white outline-none focus:border-emerald-500 font-mono resize-none"
              />
            </div>

            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-600 text-black px-5 py-2 text-xs font-mono font-bold uppercase transition"
            >
              Save Profile & Initialize Chat
            </button>
          </form>
        ) : (
          <GoogleContactsIntegration
            onImportLead={onAddLead}
            existingLeads={leads}
          />
        )}
      </div>

      {/* RIGHT PANEL: Selected Lead details & Simulated WhatsApp conversation */}
      <div className="flex flex-col border border-slate-800 bg-[#0D1117] p-4 h-[610px]">
        {activeLead ? (
          <>
            {/* Header / Profile Summary */}
            <div className="border-b border-slate-800 pb-3 flex justify-between items-start">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <User className="h-4 w-4 text-emerald-400" />
                  {activeLead.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-mono uppercase text-slate-500 flex items-center gap-1">
                    <Building className="h-3 w-3" /> {activeLead.company || "No Company"}
                  </span>
                </div>
              </div>

              {/* Status drop selector */}
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-mono uppercase text-slate-600 mb-1">Pipeline Stage</span>
                <select
                  value={activeLead.status}
                  onChange={(e) => onUpdateLeadStatus(activeLead.id, e.target.value as Lead["status"])}
                  className="bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-emerald-400 px-2 py-0.5 outline-none"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                  <option value="Closed Lost">Closed Lost</option>
                </select>
              </div>
            </div>

            {/* Quick Specs / Contacts details */}
            <div className="grid grid-cols-2 gap-3 border-b border-slate-800/60 py-2.5 text-[10px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5 truncate">
                <Phone className="h-3 w-3 text-slate-600 shrink-0" />
                <span>{activeLead.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <Mail className="h-3 w-3 text-slate-600 shrink-0" />
                <span className="truncate">{activeLead.email}</span>
              </div>
              <div className="col-span-2 flex items-center gap-1.5">
                <Target className="h-3 w-3 text-slate-600 shrink-0" />
                <span>Solution: {activeLead.productOfInterest}</span>
              </div>
              {/* Quick Follow-up Appointment Link to Calendar */}
              {(() => {
                const leadAppointments = calendarEvents.filter((e) => e.leadId === activeLead.id);
                return (
                  <div
                    onClick={() => setRightPanelTab("calendar")}
                    className="col-span-2 flex items-center justify-between bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 px-2 py-1 cursor-pointer transition rounded-xs text-[9.5px]"
                    title="Click to view or schedule follow-up appointments in the Calendar"
                  >
                    <div className="flex items-center gap-1.5 text-slate-400 truncate mr-1.5">
                      <CalendarDays className="h-3 w-3 text-emerald-400 shrink-0" />
                      <span className="shrink-0 text-slate-500 font-bold uppercase text-[8px]">Follow-up:</span>
                      {leadAppointments.length > 0 ? (
                        <span className="text-emerald-400 font-bold truncate">
                          {leadAppointments[0].date} ({leadAppointments[0].startTime}) • {leadAppointments[0].title}
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">No appointments booked</span>
                      )}
                    </div>
                    <span className="text-[8px] uppercase font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded-full border border-emerald-500/20 shrink-0">
                      {leadAppointments.length > 0 ? `${leadAppointments.length} Appt${leadAppointments.length > 1 ? "s" : ""}` : "Schedule ↗"}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Editable notes */}
            <div className="py-2.5 border-b border-slate-800/60">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wider flex items-center gap-1">
                  <FileText className="h-3 w-3" /> CRM Agent Notes
                </span>
                <span className="text-[8px] font-mono text-slate-600">Auto-saved</span>
              </div>
              <textarea
                value={activeLead.notes}
                onChange={(e) => onUpdateLeadNotes(activeLead.id, e.target.value)}
                rows={2}
                placeholder="Add contextual details here to guide the AI assistant's drafting..."
                className="w-full bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-slate-300 p-2 outline-none focus:border-slate-700 resize-none"
              />
            </div>

            {/* WhatsApp Messenger / Real-time AI Qualification Hub */}
            <div className="flex-1 flex flex-col justify-between mt-3 overflow-hidden bg-[#0A0C10] border border-slate-800">
              
              {/* Tab Headers inside Right Panel (Chat, Calendar, AI Qualify, Templates) */}
              <div className="flex border-b border-slate-800 bg-[#07090E] shrink-0">
                <button
                  type="button"
                  onClick={() => setRightPanelTab("chat")}
                  className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 border-r border-slate-850 ${
                    rightPanelTab === "chat"
                      ? "bg-[#111B21] text-emerald-400 border-b-2 border-b-emerald-500"
                      : "text-slate-500 hover:text-slate-300 hover:bg-[#0D1117]/30"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Chat
                </button>
                <button
                  type="button"
                  onClick={() => setRightPanelTab("calendar")}
                  className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 border-r border-slate-850 ${
                    rightPanelTab === "calendar"
                      ? "bg-[#111B21] text-emerald-400 border-b-2 border-b-emerald-500"
                      : "text-slate-500 hover:text-slate-300 hover:bg-[#0D1117]/30"
                  }`}
                  title="Schedule & Sync Follow-up Appointments to local JSON event store"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-emerald-400" />
                  Calendar
                  {calendarEvents.filter((e) => e.leadId === activeLead.id).length > 0 && (
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[8px] font-mono px-1 rounded-full">
                      {calendarEvents.filter((e) => e.leadId === activeLead.id).length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setRightPanelTab("qualify")}
                  className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 border-r border-slate-850 ${
                    rightPanelTab === "qualify"
                      ? "bg-[#111B21] text-emerald-400 border-b-2 border-b-emerald-500"
                      : "text-slate-500 hover:text-slate-300 hover:bg-[#0D1117]/30"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  AI Qualify
                </button>
                <button
                  type="button"
                  onClick={() => setRightPanelTab("templates")}
                  className={`flex-1 py-2 text-[10px] font-mono font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 ${
                    rightPanelTab === "templates"
                      ? "bg-[#111B21] text-amber-400 border-b-2 border-b-amber-500"
                      : "text-slate-500 hover:text-slate-300 hover:bg-[#0D1117]/30"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5 text-amber-400" />
                  Templates
                  {favoriteTemplates.length > 0 && (
                    <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[8px] font-mono px-1 rounded-full">
                      {favoriteTemplates.length}
                    </span>
                  )}
                </button>
              </div>

              {rightPanelTab === "chat" ? (
                /* CHAT SUB-PANEL */
                <div className="flex-1 flex flex-col justify-between overflow-hidden">
                  {/* Inbox Header */}
                  <div className="bg-[#111B21] border-b border-slate-800 px-3 py-1.5 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                        WhatsApp Chat Stream
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleReceiveMockReply}
                      className="text-[8px] font-mono uppercase text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 transition bg-emerald-500/5 hover:bg-emerald-500/10"
                      title="Simulate the customer typing and replying on WhatsApp"
                    >
                      Simulate Reply
                    </button>
                  </div>

                  {/* Message scroll container */}
                  <div className="flex-1 p-3 overflow-y-auto space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    {activeLead.chatHistory.length === 0 ? (
                      <div className="text-center py-10 font-mono text-slate-600 text-[10px]">
                        No messages yet. Send a welcoming message to opt-in this lead.
                      </div>
                    ) : (
                      activeLead.chatHistory.map((msg) => {
                        const isLead = msg.sender === "lead";
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col max-w-[85%] ${isLead ? "mr-auto items-start" : "ml-auto items-end"}`}
                          >
                            <div
                              className={`p-2 text-xs text-left leading-relaxed ${
                                isLead
                                  ? "bg-[#202C33] text-slate-100 rounded-r-md rounded-bl-md"
                                  : "bg-[#005C4B] text-slate-100 rounded-l-md rounded-br-md"
                              }`}
                            >
                              {msg.text}
                            </div>
                            <span className="text-[8px] font-mono text-slate-600 mt-1 uppercase flex items-center gap-1">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {!isLead && (
                                <span className="text-emerald-500 text-[9px] font-bold">✓✓</span>
                              )}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* AI Assistant copy drafts & Quick Favorites Dropdown */}
                  <div className="bg-[#111B21] border-t border-slate-850 p-2 space-y-2 shrink-0 relative">
                    <div className="flex items-center justify-between text-[9px] font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 flex items-center gap-1">
                          <Sparkles className="h-3 w-3 animate-spin-slow text-amber-400" />
                          AI Drafts
                        </span>

                        {/* Favorite Templates Quick Dropdown */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setIsTemplateDropdownOpen(!isTemplateDropdownOpen)}
                            className="flex items-center gap-1 text-[8px] font-mono uppercase bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 hover:bg-amber-500/20 transition"
                          >
                            <Bookmark className="h-2.5 w-2.5 fill-amber-400" />
                            Favorites ▾
                          </button>

                          {isTemplateDropdownOpen && (
                            <div className="absolute bottom-6 left-0 w-64 bg-[#0A0C10] border border-slate-800 shadow-2xl z-50 p-2 space-y-1.5 text-left">
                              <div className="flex justify-between items-center border-b border-slate-850 pb-1">
                                <span className="text-[9px] font-mono uppercase font-bold text-amber-400 flex items-center gap-1">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  Favorite Templates
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setIsTemplateDropdownOpen(false)}
                                  className="text-slate-500 hover:text-white text-[10px]"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="max-h-48 overflow-y-auto divide-y divide-slate-850 space-y-1 scrollbar-thin">
                                {favoriteTemplates.length === 0 ? (
                                  <div className="text-[9px] text-slate-500 p-2 text-center font-mono">
                                    No favorite templates yet.
                                  </div>
                                ) : (
                                  favoriteTemplates.map((tpl) => (
                                    <button
                                      key={tpl.id}
                                      type="button"
                                      onClick={() => handleApplyTemplate(tpl)}
                                      className="w-full text-left p-1.5 hover:bg-slate-900 transition block rounded-sm space-y-0.5 group"
                                    >
                                      <div className="flex items-center justify-between text-[9px] font-mono font-bold text-white group-hover:text-emerald-400">
                                        <span className="truncate max-w-[150px]">{tpl.title}</span>
                                        <span className="text-[7.5px] uppercase px-1 py-0.2 bg-slate-850 text-slate-400">
                                          {tpl.category}
                                        </span>
                                      </div>
                                      <p className="text-[8.5px] font-mono text-slate-400 truncate dir-rtl">
                                        {formatTemplateText(tpl.text, activeLead)}
                                      </p>
                                    </button>
                                  ))
                                )}
                              </div>

                              <div className="pt-1 border-t border-slate-850 flex justify-between items-center text-[8.5px] font-mono">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsTemplateDropdownOpen(false);
                                    setIsTemplateDrawerOpen(true);
                                  }}
                                  className="text-amber-400 hover:underline font-bold flex items-center gap-0.5"
                                >
                                  Open Template Drawer ↗
                                </button>
                                {(replyText || draftedMessage) && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsTemplateDropdownOpen(false);
                                      handleOpenCreateTemplate(replyText || draftedMessage);
                                      setRightPanelTab("templates");
                                    }}
                                    className="text-emerald-400 hover:underline font-bold"
                                  >
                                    + Save Current Input
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Open Full Drawer Quick Button */}
                        <button
                          type="button"
                          onClick={() => setIsTemplateDrawerOpen(true)}
                          className="flex items-center gap-1 text-[8px] font-mono uppercase bg-slate-900 border border-slate-700 text-amber-300 hover:border-amber-500/50 hover:text-white px-1.5 py-0.5 transition"
                          title="Open WhatsApp Template Manager Drawer"
                        >
                          <Bookmark className="h-2.5 w-2.5 fill-amber-400" />
                          Drawer ↗
                        </button>
                      </div>

                      <div className="flex gap-1.5">
                        <select
                          value={selectedTone}
                          onChange={(e) => setSelectedTone(e.target.value)}
                          className="bg-[#0A0C10] border border-slate-800 text-[8px] text-slate-400 uppercase font-mono px-1 outline-none"
                        >
                          <option value="professional">Professional</option>
                          <option value="friendly">Friendly</option>
                          <option value="urgent">Urgent</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleAIDraftRequest}
                          disabled={isGeneratingDraft}
                          className="text-[8px] bg-slate-900 border border-slate-700 text-slate-300 font-mono uppercase px-1.5 py-0.5 hover:text-white"
                        >
                          {isGeneratingDraft ? "Generating..." : "Gen Draft"}
                        </button>
                      </div>
                    </div>

                    {draftedMessage ? (
                      <div className="bg-[#1A2328] border border-slate-850 p-2 text-[10px] font-mono text-slate-300 relative text-left flex justify-between items-start gap-2">
                        <p className="leading-relaxed flex-1">{draftedMessage}</p>
                        <div className="flex flex-col gap-1 items-end shrink-0">
                          <button
                            type="button"
                            onClick={handleApplyDraft}
                            className="text-[8px] uppercase bg-emerald-500 text-black px-1.5 py-0.5 font-bold hover:bg-emerald-400"
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleOpenCreateTemplate(draftedMessage);
                              setRightPanelTab("templates");
                            }}
                            className="text-[8px] uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40 px-1 py-0.5 font-mono hover:bg-amber-500/30 flex items-center gap-0.5"
                          >
                            <Star className="h-2.5 w-2.5 fill-amber-400" /> Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[9px] text-slate-600 font-mono text-left leading-tight">
                        Tip: Click <span className="text-amber-400 font-bold">Favorites ▾</span> above or <span className="text-slate-400 font-bold">Gen Draft</span> to quickly populate messages.
                      </p>
                    )}
                  </div>

                  {/* Chat Input form */}
                  <form onSubmit={handleSendText} className="bg-[#111B21] p-2 border-t border-slate-800 flex gap-2 shrink-0">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type simulated message to send on WhatsApp..."
                      className="flex-1 bg-[#2A3942] border border-transparent outline-none px-3 py-1.5 text-xs text-white placeholder-slate-500 font-mono focus:border-slate-700"
                    />
                    <button
                      type="submit"
                      className="bg-emerald-500 hover:bg-emerald-600 text-black px-3 flex items-center justify-center transition"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              ) : rightPanelTab === "calendar" ? (
                /* CALENDAR SUB-PANEL */
                <LeadCalendar
                  activeLead={activeLead}
                  onSendChatMessage={onSendChatMessage}
                  onSwitchToChat={() => setRightPanelTab("chat")}
                />
              ) : rightPanelTab === "templates" ? (
                /* WHATSAPP MESSAGE TEMPLATES SUB-PANEL */
                <div className="flex-1 flex flex-col justify-between overflow-hidden bg-[#0A0C10] text-left">
                  {/* Templates Header Controls */}
                  <div className="bg-[#111B21] p-2.5 border-b border-slate-800 space-y-2 shrink-0">
                    <div className="flex items-center justify-between flex-wrap gap-1.5">
                      <span className="text-[10px] font-mono font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                        <Bookmark className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        WhatsApp Message Templates
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsTemplateDrawerOpen(true)}
                          title="Open Fullscreen Template Manager Drawer with AI Generator & Placeholders"
                          className="text-[9px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-mono font-bold uppercase px-2 py-1 transition flex items-center gap-1"
                        >
                          <Bookmark className="h-3 w-3 fill-amber-400" /> Open Drawer ↗
                        </button>
                        <button
                          type="button"
                          onClick={handleExportTemplates}
                          title="Export all templates to local JSON file"
                          className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-amber-500/50 font-mono font-bold uppercase px-2 py-1 transition flex items-center gap-1"
                        >
                          <Download className="h-3 w-3 text-amber-400" /> Export JSON
                        </button>
                        <label
                          title="Import templates from local JSON file"
                          className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-emerald-500/50 font-mono font-bold uppercase px-2 py-1 transition flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="h-3 w-3 text-emerald-400" /> Import
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={handleImportTemplates}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleOpenCreateTemplate(replyText)}
                          className="text-[9px] bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold uppercase px-2 py-1 transition flex items-center gap-1"
                        >
                          <Plus className="h-3 w-3" /> New
                        </button>
                      </div>
                    </div>

                    {/* Search & Favorites Toggle */}
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="h-3 w-3 text-slate-500 absolute left-2 top-2" />
                        <input
                          type="text"
                          value={templateSearch}
                          onChange={(e) => setTemplateSearch(e.target.value)}
                          placeholder="Search template title or text..."
                          className="w-full bg-[#0A0C10] border border-slate-800 text-[9px] font-mono text-slate-300 pl-7 pr-2 py-1 outline-none focus:border-amber-500/50"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                        className={`text-[8.5px] font-mono uppercase px-2 py-1 border transition flex items-center gap-1 ${
                          showOnlyFavorites
                            ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                            : "bg-[#0A0C10] text-slate-400 border-slate-800 hover:text-white"
                        }`}
                      >
                        <Star className={`h-3 w-3 ${showOnlyFavorites ? "fill-amber-400 text-amber-400" : ""}`} />
                        Favorites Only
                      </button>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[8px] font-mono">
                      {["All", "Booking", "Pricing", "Location", "Follow-up", "VIP Home Service", "General"].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setTemplateCategory(cat)}
                          className={`px-2 py-0.5 rounded-sm uppercase whitespace-nowrap transition ${
                            templateCategory === cat
                              ? "bg-amber-500 text-black font-bold"
                              : "bg-[#0D1117] text-slate-400 hover:text-white border border-slate-800"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Template Create / Edit Overlay Form */}
                  {isEditingTemplate ? (
                    <form onSubmit={handleSaveTemplateSubmit} className="p-3 bg-[#0D1117] border-b border-slate-800 space-y-2.5 overflow-y-auto max-h-[70%]">
                      <div className="flex justify-between items-center border-b border-slate-850 pb-1.5">
                        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">
                          {editingTemplateId ? "Edit WhatsApp Template" : "Create New WhatsApp Template"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsEditingTemplate(false)}
                          className="text-slate-500 hover:text-white text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] font-mono uppercase text-slate-400 block">Template Title</label>
                        <input
                          type="text"
                          required
                          value={tplTitle}
                          onChange={(e) => setTplTitle(e.target.value)}
                          placeholder="e.g. Weekend Discount Offer..."
                          className="w-full bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-white px-2 py-1 outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[8.5px] font-mono uppercase text-slate-400 block mb-0.5">Category</label>
                          <select
                            value={tplCategory}
                            onChange={(e) => setTplCategory(e.target.value as any)}
                            className="w-full bg-[#0A0C10] border border-slate-800 text-[9px] font-mono text-slate-300 px-2 py-1 outline-none"
                          >
                            <option value="Booking">Booking</option>
                            <option value="Pricing">Pricing</option>
                            <option value="Location">Location</option>
                            <option value="Follow-up">Follow-up</option>
                            <option value="General">General</option>
                          </select>
                        </div>
                        <div className="flex items-end pb-1">
                          <label className="flex items-center gap-1.5 text-[9px] font-mono text-amber-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={tplFavorite}
                              onChange={(e) => setTplFavorite(e.target.checked)}
                              className="accent-amber-500"
                            />
                            Save as Favorite
                          </label>
                        </div>
                      </div>

                      {/* Tag insertion buttons */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[8px] font-mono text-slate-500">
                          <span>Dynamic Merge Tags:</span>
                          <span className="text-slate-600">Click to insert</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {["name", "product", "company", "phone"].map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleInsertTag(tag)}
                              className="text-[8px] font-mono bg-slate-900 border border-slate-700 text-slate-300 px-1.5 py-0.5 hover:border-amber-500 hover:text-amber-400"
                            >
                              + &#123;&#123;{tag}&#125;&#125;
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[8.5px] font-mono uppercase text-slate-400 block">Message Body</label>
                        <textarea
                          required
                          rows={4}
                          value={tplText}
                          onChange={(e) => setTplText(e.target.value)}
                          placeholder="Type WhatsApp template text using dynamic tags like {{name}}..."
                          className="w-full bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-white p-2 outline-none focus:border-amber-500 resize-none dir-rtl"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingTemplate(false)}
                          className="text-[9px] font-mono uppercase px-2.5 py-1 text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="text-[9px] font-mono uppercase bg-amber-500 hover:bg-amber-400 text-black font-bold px-3 py-1"
                        >
                          {editingTemplateId ? "Save Changes" : "Create Template"}
                        </button>
                      </div>
                    </form>
                  ) : null}

                  {/* Templates Card List */}
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800">
                    {filteredTemplates.length === 0 ? (
                      <div className="text-center py-12 space-y-2">
                        <Bookmark className="h-6 w-6 text-slate-700 mx-auto" />
                        <p className="text-[10px] font-mono text-slate-500">
                          No matching WhatsApp templates found.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenCreateTemplate()}
                          className="text-[9px] font-mono uppercase text-amber-400 underline"
                        >
                          Create your first template
                        </button>
                      </div>
                    ) : (
                      filteredTemplates.map((tpl) => (
                        <div
                          key={tpl.id}
                          className="bg-[#0D1117] border border-slate-800 hover:border-slate-700 p-2.5 rounded-sm space-y-2 transition group"
                        >
                          {/* Card Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleToggleFavorite(tpl.id, e)}
                                title={tpl.isFavorite ? "Remove from favorites" : "Add to favorites"}
                                className="text-slate-600 hover:text-amber-400 transition"
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${
                                    tpl.isFavorite
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-600 hover:text-amber-400"
                                  }`}
                                />
                              </button>
                              <span className="text-[11px] font-mono font-bold text-white group-hover:text-amber-400 transition">
                                {tpl.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[8px] font-mono uppercase px-1.5 py-0.5 bg-slate-900 text-slate-400 border border-slate-800">
                                {tpl.category}
                              </span>
                              <span className="text-[8px] font-mono text-slate-500">
                                Used {tpl.usageCount}x
                              </span>
                            </div>
                          </div>

                          {/* Rendered Text Box */}
                          <div className="bg-[#05070A] p-2 border border-slate-850 text-[10px] font-mono text-slate-300 leading-relaxed text-right dir-rtl">
                            {formatTemplateText(tpl.text, activeLead)}
                          </div>

                          {/* Footer Actions */}
                          <div className="flex items-center justify-between pt-1 border-t border-slate-850 text-[8.5px] font-mono">
                            <div className="text-slate-500">
                              Previewing for: <span className="text-emerald-400 font-bold">{activeLead?.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => handleCopyTemplateText(tpl, e)}
                                className="text-slate-400 hover:text-white flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-900 border border-slate-800"
                                title="Copy message to clipboard"
                              >
                                {copiedTemplateId === tpl.id ? (
                                  <>
                                    <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-2.5 w-2.5" /> Copy
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={(e) => handleOpenEditTemplate(tpl, e)}
                                className="text-slate-400 hover:text-amber-400 flex items-center gap-0.5 px-1.5 py-0.5 bg-slate-900 border border-slate-800"
                                title="Edit template text"
                              >
                                <Edit3 className="h-2.5 w-2.5" /> Edit
                              </button>

                              <button
                                type="button"
                                onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                                className="text-slate-500 hover:text-rose-400 flex items-center gap-0.5 px-1 py-0.5"
                                title="Delete template"
                              >
                                <Trash2 className="h-2.5 w-2.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleApplyTemplate(tpl)}
                                className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold uppercase px-2 py-0.5 flex items-center gap-1 transition"
                              >
                                <Send className="h-2.5 w-2.5" /> Use in Chat
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* REAL-TIME AI QUALIFICATION SUB-PANEL */
                <div className="flex-1 flex flex-col justify-between overflow-y-auto p-3.5 space-y-4 bg-[#0A0C10] scrollbar-thin scrollbar-thumb-slate-800">
                  
                  {/* Verdict & Intent Score */}
                  <div className="border border-slate-800/80 bg-[#0D1117] p-3 rounded-sm flex items-center justify-between">
                    <div className="text-left space-y-1">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 font-mono block">AI Intent Verdict</span>
                      {(() => {
                        const qStatus = activeLead.qualification?.status || "Nurturing";
                        let badgeStyle = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                        if (qStatus === "Qualified") badgeStyle = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                        if (qStatus === "Warm Opportunity") badgeStyle = "text-blue-400 bg-blue-500/10 border-blue-500/20";
                        if (qStatus === "Unqualified") badgeStyle = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                        return (
                          <span className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border rounded-full ${badgeStyle}`}>
                            {qStatus}
                          </span>
                        );
                      })()}
                    </div>

                    {/* Progress score */}
                    <div className="flex flex-col items-end text-right">
                      <span className="text-[8px] uppercase tracking-wider text-slate-500 font-mono block">Qual Score</span>
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-xl font-bold font-mono text-white">
                          {activeLead.qualification?.score || 45}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Intent Bar */}
                  <div className="space-y-1 text-left">
                    <div className="flex justify-between text-[9px] font-mono text-slate-500">
                      <span>Low Intent</span>
                      <span>Product Fit Threshold (75%)</span>
                      <span>High Intent</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 border border-slate-850 overflow-hidden relative">
                      {/* Target marker */}
                      <div className="absolute top-0 bottom-0 left-[75%] border-l border-slate-700 z-10"></div>
                      <div 
                        className={`h-full transition-all duration-500 ${
                          (activeLead.qualification?.score || 45) >= 75 ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                        style={{ width: `${activeLead.qualification?.score || 45}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* BANT Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Budget */}
                    <div className="bg-[#0D1117] border border-slate-850 p-2 text-left space-y-1">
                      <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                        <Coins className="h-3 w-3 text-amber-500" />
                        Budget
                      </span>
                      <p className="text-[9.5px] text-slate-300 font-mono leading-tight">
                        {activeLead.qualification?.budget || "Budget constraints not discussed in chat history."}
                      </p>
                    </div>

                    {/* Authority */}
                    <div className="bg-[#0D1117] border border-slate-850 p-2 text-left space-y-1">
                      <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-blue-500" />
                        Authority
                      </span>
                      <p className="text-[9.5px] text-slate-300 font-mono leading-tight">
                        {activeLead.qualification?.authority || "No clear corporate decision maker identified yet."}
                      </p>
                    </div>

                    {/* Need */}
                    <div className="bg-[#0D1117] border border-slate-850 p-2 text-left space-y-1">
                      <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                        <Target className="h-3 w-3 text-rose-500" />
                        Need / Pain Point
                      </span>
                      <p className="text-[9.5px] text-slate-300 font-mono leading-tight font-sans">
                        {activeLead.qualification?.need || "Evaluating general interest in core features."}
                      </p>
                    </div>

                    {/* Timeline */}
                    <div className="bg-[#0D1117] border border-slate-850 p-2 text-left space-y-1">
                      <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-emerald-500" />
                        Timeline
                      </span>
                      <p className="text-[9.5px] text-slate-300 font-mono leading-tight">
                        {activeLead.qualification?.timeline || "Procurement timeframe is currently undetermined."}
                      </p>
                    </div>
                  </div>

                  {/* AI Qualification Executive Summary */}
                  <div className="border border-amber-500/25 bg-[#12140D] p-3 text-left space-y-1 rounded-sm">
                    <span className="text-[8px] font-mono uppercase font-bold text-amber-500 flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Executive Intent Evaluation
                    </span>
                    <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                      {activeLead.qualification?.summary || "No active AI audit has been performed on this lead yet. Send a WhatsApp message or click Re-Qualify below to compute."}
                    </p>
                  </div>

                  {/* Actionable Next Steps */}
                  <div className="space-y-1.5 text-left bg-slate-950/40 p-2.5 border border-slate-850">
                    <span className="text-[8.5px] font-mono uppercase font-bold text-slate-400 block mb-1">
                      Recommended Next Sales Steps
                    </span>
                    <div className="space-y-2">
                      {(activeLead.qualification?.nextSteps || [
                        "Send warm product introduction via WhatsApp",
                        "Inquire about their current support operations budget",
                        "Confirm client successfully opted-in"
                      ]).map((step, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-[10px] font-mono text-slate-400 leading-tight">
                          <span className="h-4 w-4 shrink-0 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center text-[8px] text-emerald-400 font-bold font-mono">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Trigger Manual Qualification */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleForceQualify}
                      disabled={isQualifying}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-black py-2 text-xs font-mono font-bold uppercase tracking-wider transition flex items-center justify-center gap-2"
                    >
                      <Sparkles className="h-3.5 w-3.5 fill-black" />
                      {isQualifying ? "Analyzing BANT Criteria..." : "Trigger AI Qualification Review"}
                    </button>
                    <span className="text-[8px] font-mono text-slate-500 text-center block mt-1">
                      Last Updated: {activeLead.qualification?.lastAudited ? new Date(activeLead.qualification.lastAudited).toLocaleTimeString() : "Never"}
                    </span>
                  </div>

                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-600 font-mono text-xs">
            Select a sales lead to open full CRM details & WhatsApp thread.
          </div>
        )}
      </div>

      {/* Template Manager Drawer */}
      <TemplateManagerDrawer
        isOpen={isTemplateDrawerOpen}
        onClose={() => setIsTemplateDrawerOpen(false)}
        templates={templates}
        onSaveTemplate={(savedTpl) => {
          setTemplates((prev) => {
            const exists = prev.some((t) => t.id === savedTpl.id);
            if (exists) {
              return prev.map((t) => (t.id === savedTpl.id ? savedTpl : t));
            }
            return [savedTpl, ...prev];
          });
        }}
        onDeleteTemplate={(id) => {
          setTemplates((prev) => prev.filter((t) => t.id !== id));
        }}
        onToggleFavorite={(id) => {
          setTemplates((prev) =>
            prev.map((t) => (t.id === id ? { ...t, isFavorite: !t.isFavorite } : t))
          );
        }}
        onApplyTemplateToChat={(formattedText, tplId) => {
          setReplyText(formattedText);
          setTemplates((prev) =>
            prev.map((t) =>
              t.id === tplId
                ? { ...t, usageCount: t.usageCount + 1, lastUsed: new Date().toISOString() }
                : t
            )
          );
          setRightPanelTab("chat");
        }}
        activeLead={activeLead}
        onImportTemplates={(imported) => {
          setTemplates((prev) => {
            const existingIds = new Set(prev.map((t) => t.id));
            const newItems = imported.filter((t) => !existingIds.has(t.id));
            return [...newItems, ...prev];
          });
        }}
      />
    </div>
  );
}
