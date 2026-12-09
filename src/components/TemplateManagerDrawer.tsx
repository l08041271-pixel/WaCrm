import React, { useState, useMemo, useEffect } from "react";
import {
  Bookmark,
  Plus,
  Search,
  Star,
  Copy,
  CheckCircle2,
  Edit3,
  Trash2,
  Download,
  Upload,
  Send,
  Sparkles,
  Layers,
  X,
  RefreshCw,
  Tag,
  Check,
  Eye,
  Sliders,
  Share2,
  FileText,
  Clock,
  User,
  Zap,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  AlertCircle,
  Lightbulb,
  Wand2,
  SlidersHorizontal,
  Building2,
  Home,
  Dumbbell,
  Flame,
  CheckCircle,
  Info
} from "lucide-react";
import { WhatsAppTemplate, Lead } from "../types";
import {
  SERVICE_TYPE_CONFIGS,
  ServiceTypeConfig,
  PlaceholderRelevance,
  analyzeTemplatePlaceholders,
  detectServiceTypeFromLead,
  isPlaceholderPresent,
  AnalysisResult
} from "./templateAutoSuggest";

interface TemplateManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  templates: WhatsAppTemplate[];
  onSaveTemplate: (template: WhatsAppTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onApplyTemplateToChat: (formattedText: string, templateId: string) => void;
  activeLead?: Lead;
  onImportTemplates: (templates: WhatsAppTemplate[]) => void;
}

export const TEMPLATE_CATEGORIES = [
  "All",
  "Booking",
  "Pricing",
  "Location",
  "Follow-up",
  "VIP Home Service",
  "General"
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export const DYNAMIC_PLACEHOLDERS = [
  { tag: "{lead_name}", legacy: "{{name}}", label: "Lead Name", desc: "Customer full name", example: "Bandar Al-Sudairy" },
  { tag: "{service_type}", legacy: "{{product}}", label: "Service Type", desc: "Requested massage therapy", example: "VIP Home Swedish Massage (90 min)" },
  { tag: "{company}", legacy: "{{company}}", label: "Company / District", desc: "Client corporate or Riyadh district", example: "Al-Malqa, Riyadh" },
  { tag: "{phone}", legacy: "{{phone}}", label: "Phone Number", desc: "WhatsApp contact number", example: "+966 50 111 2233" },
  { tag: "{pricing}", legacy: "{{pricing}}", label: "Pricing / Offer", desc: "Standard or discounted rate", example: "340 SAR (Save 15%)" },
  { tag: "{booking_time}", legacy: "{{time}}", label: "Timing / Slot", desc: "Target appointment time", example: "Today at 7:30 PM" }
];

export function replaceDynamicPlaceholders(rawText: string, lead?: Lead): string {
  if (!rawText) return "";

  const name = lead?.name || "Valued Client";
  const service = lead?.productOfInterest || "VIP Luxury Massage (90 min)";
  const company = lead?.company || "Riyadh District";
  const phone = lead?.phone || "+966 50 000 0000";
  const pricing = "340 SAR (Save 15% VIP Offer)";
  const bookingTime = "Today Evening / Flexible Slot";

  return rawText
    // Support modern curly brackets {lead_name}, {service_type}, etc.
    .replace(/\{lead_name\}/gi, name)
    .replace(/\{service_type\}/gi, service)
    .replace(/\{company\}/gi, company)
    .replace(/\{phone\}/gi, phone)
    .replace(/\{pricing\}/gi, pricing)
    .replace(/\{booking_time\}/gi, bookingTime)
    // Support legacy double curly braces {{name}}, {{product}}, etc.
    .replace(/\{\{name\}\}/gi, name)
    .replace(/\{\{product\}\}/gi, service)
    .replace(/\{\{company\}\}/gi, company)
    .replace(/\{\{phone\}\}/gi, phone)
    .replace(/\{\{pricing\}\}/gi, pricing)
    .replace(/\{\{time\}\}/gi, bookingTime);
}

export default function TemplateManagerDrawer({
  isOpen,
  onClose,
  templates,
  onSaveTemplate,
  onDeleteTemplate,
  onToggleFavorite,
  onApplyTemplateToChat,
  activeLead,
  onImportTemplates
}: TemplateManagerDrawerProps) {
  // Global Inspection Service Type across drawer
  const [activeInspectionService, setActiveInspectionService] = useState<string>(() => {
    return detectServiceTypeFromLead(activeLead?.productOfInterest);
  });

  // Keep inspection service synced when activeLead changes
  useEffect(() => {
    if (activeLead?.productOfInterest) {
      setActiveInspectionService(detectServiceTypeFromLead(activeLead.productOfInterest));
    }
  }, [activeLead?.productOfInterest]);

  // Filter and search states
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Editor states
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState<WhatsAppTemplate["category"]>("Booking");
  const [formServiceType, setFormServiceType] = useState<string>("VIP_HOME");
  const [formText, setFormText] = useState("");
  const [formFavorite, setFormFavorite] = useState(false);
  const [previewMode, setPreviewMode] = useState<"interpolated" | "raw">("interpolated");
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Real-time Auto-Suggest Analysis for Editor
  const autoSuggestAnalysis: AnalysisResult = useMemo(() => {
    return analyzeTemplatePlaceholders(formText, formServiceType);
  }, [formText, formServiceType]);

  // Filtered Templates list
  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      const matchesCategory =
        selectedCategory === "All" ||
        tpl.category.toLowerCase() === selectedCategory.toLowerCase() ||
        (selectedCategory === "VIP Home Service" && (tpl.category as string) === "VIP Home Service");
      
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.text.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q);

      const matchesFavorite = !showFavoritesOnly || tpl.isFavorite;

      return matchesCategory && matchesSearch && matchesFavorite;
    });
  }, [templates, selectedCategory, searchQuery, showFavoritesOnly]);

  if (!isOpen) return null;

  const handleOpenNew = (initialText: string = "") => {
    setEditingId(null);
    setFormTitle("");
    setFormCategory(activeInspectionService === "VIP_HOME" ? "VIP Home Service" : "Booking");
    setFormServiceType(activeInspectionService || "VIP_HOME");
    setFormText(initialText);
    setFormFavorite(true);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (tpl: WhatsAppTemplate) => {
    setEditingId(tpl.id);
    setFormTitle(tpl.title);
    setFormCategory(tpl.category);
    // Find matching service archetype
    const matchedService = tpl.targetServiceType
      ? (SERVICE_TYPE_CONFIGS.find((c) => c.label === tpl.targetServiceType)?.id || detectServiceTypeFromLead(tpl.targetServiceType, tpl.category))
      : (tpl.category === "VIP Home Service" ? "VIP_HOME" : activeInspectionService);
    setFormServiceType(matchedService);
    setFormText(tpl.text);
    setFormFavorite(tpl.isFavorite);
    setIsEditorOpen(true);
  };

  const handleDuplicate = (tpl: WhatsAppTemplate) => {
    const cloned: WhatsAppTemplate = {
      id: `tpl-${Date.now()}`,
      title: `${tpl.title} (Copy)`,
      category: tpl.category,
      targetServiceType: tpl.targetServiceType,
      text: tpl.text,
      isFavorite: false,
      usageCount: 0,
      lastUsed: new Date().toISOString()
    };
    onSaveTemplate(cloned);
  };

  const handleInsertPlaceholder = (tag: string) => {
    setFormText((prev) => {
      if (!prev) return tag;
      return `${prev} ${tag}`;
    });
  };

  const handleInsertContextualPhrase = (phrase: string) => {
    setFormText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return phrase;
      return `${trimmed} ${phrase}`;
    });
  };

  const handleAutoInsertAllMissing = () => {
    if (autoSuggestAnalysis.suggestedCompletionPhraseAr) {
      handleInsertContextualPhrase(autoSuggestAnalysis.suggestedCompletionPhraseAr);
    } else {
      const missingTags = [
        ...autoSuggestAnalysis.missingRequired,
        ...autoSuggestAnalysis.missingRecommended
      ]
        .map((p) => p.tag)
        .join(" ");
      handleInsertPlaceholder(missingTags);
    }
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formText.trim()) return;

    const serviceConfig = SERVICE_TYPE_CONFIGS.find((c) => c.id === formServiceType);

    const templateData: WhatsAppTemplate = {
      id: editingId || `tpl-${Date.now()}`,
      title: formTitle.trim(),
      category: formCategory,
      targetServiceType: serviceConfig?.label || "General",
      text: formText.trim(),
      isFavorite: formFavorite,
      usageCount: editingId ? templates.find((t) => t.id === editingId)?.usageCount || 0 : 0,
      lastUsed: new Date().toISOString()
    };

    onSaveTemplate(templateData);
    setIsEditorOpen(false);
    setEditingId(null);
    setFormTitle("");
    setFormText("");
  };

  const handleCopyText = (tpl: WhatsAppTemplate) => {
    const formatted = replaceDynamicPlaceholders(tpl.text, activeLead);
    navigator.clipboard.writeText(formatted);
    setCopiedId(tpl.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApply = (tpl: WhatsAppTemplate) => {
    const formatted = replaceDynamicPlaceholders(tpl.text, activeLead);
    onApplyTemplateToChat(formatted, tpl.id);
    onClose();
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(templates, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `whatsapp-templates-riyadh-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          const existingIds = new Set(templates.map((t) => t.id));
          const validImported: WhatsAppTemplate[] = parsed
            .filter((t: any) => t && (t.title || t.text))
            .map((t: any, idx: number) => ({
              id: t.id && !existingIds.has(t.id) ? String(t.id) : `tpl-imp-${Date.now()}-${idx}`,
              title: String(t.title || "Imported Snippet"),
              category: ["Booking", "Pricing", "Location", "Follow-up", "VIP Home Service", "General"].includes(t.category)
                ? t.category
                : "General",
              targetServiceType: t.targetServiceType || "General",
              text: String(t.text || ""),
              isFavorite: Boolean(t.isFavorite),
              usageCount: typeof t.usageCount === "number" ? t.usageCount : 0,
              lastUsed: t.lastUsed || new Date().toISOString()
            }));
          onImportTemplates(validImported);
        }
      } catch (err) {
        console.error("Failed to import template JSON", err);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleGenerateAiSnippet = async () => {
    setIsAiGenerating(true);
    try {
      const activeConfig = SERVICE_TYPE_CONFIGS.find((c) => c.id === formServiceType);
      const promptContext = `Target Service: ${activeConfig?.label} (${activeConfig?.labelAr}). Category: ${formCategory}. Required placeholders to include: {lead_name}, {service_type}, {company}, {pricing}. Context: Riyadh Men's Luxury Massage CRM.`;
      const response = await fetch("/api/generate-social-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "WhatsApp",
          inquiryText: `Write a high-converting ${formCategory} template for Riyadh Massage CRM with dynamic placeholders: ${promptContext}`,
          clientName: "{lead_name}"
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.reply) {
          setFormText(data.reply);
          if (!formTitle) {
            setFormTitle(`${activeConfig?.label} - ${formCategory} Outreach`);
          }
        }
      }
    } catch (e) {
      console.warn("AI generation fallback", e);
      if (formServiceType === "VIP_HOME") {
        setFormText(`أهلاً بك أستاذ {lead_name}! تم تأكيد طلبك لخدمة {service_type} الفاخرة في الرياض. أخصائي المساج المعتمد جاهز للانطلاق إلى موقعكم بحي {company} في الموعد المحدد {booking_time}. السعر الإجمالي {pricing} شامل الزيوت الطبيعية والمفرش الطبي الفندقي.`);
      } else if (formServiceType === "CORPORATE") {
        setFormText(`سعادة الأستاذ {lead_name}، يسرنا في مركز المساج الفاخر بالرياض تقديم باقة {service_type} لمنسوبي شركة {company}. يسعدنا ترتيب الموعد {booking_time} بسعر حصري {pricing}.`);
      } else {
        setFormText(`أهلاً بك أستاذ {lead_name}! يسعدنا تأكيد حجزك لباقة {service_type} الفاخرة بالرياض. الموعد المتاح {booking_time} بسعر {pricing}. هل نعتمد حجزك؟`);
      }
      if (!formTitle) setFormTitle(`${formCategory} Outreach - Riyadh VIP`);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Booking":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "Pricing":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "Location":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "Follow-up":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
      case "VIP Home Service":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  };

  const getServiceBadgeColor = (serviceId: string) => {
    switch (serviceId) {
      case "VIP_HOME":
        return "bg-rose-500/15 text-rose-300 border-rose-500/40";
      case "CORPORATE":
        return "bg-blue-500/15 text-blue-300 border-blue-500/40";
      case "IN_SPA":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
      case "SPORTS":
        return "bg-amber-500/15 text-amber-300 border-amber-500/40";
      case "HOT_STONE":
        return "bg-purple-500/15 text-purple-300 border-purple-500/40";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden text-left font-sans">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-out Drawer Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-2xl bg-[#0B0E14] border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl">
          
          {/* Drawer Top Header */}
          <div className="bg-[#111722] border-b border-slate-800 p-4 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-sm bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Bookmark className="h-4 w-4 fill-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                    WhatsApp Outreach Template Manager
                  </h2>
                  <span className="text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full">
                    {templates.length} Snippets
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-400 mt-0.5 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-amber-400 inline" />
                  <span>Smart Auto-Suggest detects & highlights service-specific placeholders.</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenNew()}
                className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase px-3 py-1.5 flex items-center gap-1.5 transition shadow-lg shadow-amber-500/10"
              >
                <Plus className="h-3.5 w-3.5 stroke-[3]" />
                New Snippet
              </button>
              <button
                type="button"
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1.5 rounded-sm hover:bg-slate-800 transition"
                title="Close Template Drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Active Lead Context Bar */}
          <div className="bg-[#080A0E] border-b border-slate-800/80 px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-400 flex-wrap gap-2">
            <div className="flex items-center gap-2 truncate">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <User className="h-3 w-3 text-emerald-400" /> Active Lead:
              </span>
              {activeLead ? (
                <span className="text-white font-bold flex items-center gap-1.5 truncate">
                  <span className="text-emerald-400">{activeLead.name}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-amber-300 text-[10px]">{activeLead.productOfInterest}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-400 text-[10px]">{activeLead.phone}</span>
                </span>
              ) : (
                <span className="text-slate-500 italic">No lead currently selected in CRM</span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportJSON}
                className="text-[9px] uppercase text-slate-400 hover:text-white flex items-center gap-1 hover:underline"
                title="Export all templates as JSON"
              >
                <Download className="h-3 w-3 text-amber-400" /> Export JSON
              </button>
              <span className="text-slate-700">|</span>
              <label
                className="text-[9px] uppercase text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer hover:underline"
                title="Import templates from JSON"
              >
                <Upload className="h-3 w-3 text-emerald-400" /> Import
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportJSON}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Search, Favorites & Auto-Suggest Service Inspector Filter */}
          <div className="p-4 border-b border-slate-800/80 space-y-3 bg-[#0D1117]/60 shrink-0">
            {/* Search + Favorites Toggle */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search template title, snippet body, tags or category..."
                  className="w-full bg-[#07090D] border border-slate-800 text-xs font-mono text-slate-200 pl-9 pr-3 py-2 outline-none focus:border-amber-400/50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider border transition flex items-center gap-1.5 shrink-0 ${
                  showFavoritesOnly
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/50"
                    : "bg-[#07090D] text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${showFavoritesOnly ? "fill-amber-400 text-amber-400" : ""}`} />
                Favorites Only
              </button>
            </div>

            {/* Service Type Auto-Suggest Inspector Bar */}
            <div className="bg-[#07090E] border border-slate-800/90 p-2.5 rounded-sm flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold uppercase text-amber-400 flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3" /> Auto-Suggest Service:
                </span>
                <select
                  value={activeInspectionService}
                  onChange={(e) => setActiveInspectionService(e.target.value)}
                  className="bg-[#0D1117] border border-slate-750 text-xs font-mono text-white px-2 py-1 outline-none focus:border-amber-400 rounded-xs"
                >
                  {SERVICE_TYPE_CONFIGS.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label} ({st.labelAr})
                    </option>
                  ))}
                </select>
              </div>

              {activeLead && (
                <button
                  type="button"
                  onClick={() => setActiveInspectionService(detectServiceTypeFromLead(activeLead.productOfInterest))}
                  className="text-[9px] font-mono text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-xs flex items-center gap-1 transition"
                  title="Detect and match service type from active lead"
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  Sync Active Lead: {activeLead.name.split(" ")[0]}
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {TEMPLATE_CATEGORIES.map((cat) => {
                const count = templates.filter((t) => cat === "All" || t.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[10.5px] font-mono uppercase px-2.5 py-1 font-bold border transition whitespace-nowrap flex items-center gap-1.5 ${
                      selectedCategory === cat
                        ? "bg-amber-400/10 border-amber-400 text-amber-300"
                        : "bg-[#07090D] border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {cat}
                    <span className="text-[8.5px] opacity-70 bg-black/40 px-1 py-0.2 rounded-full">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MAIN DRAWER BODY: Editor Overlay OR Snippet Grid */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
            {isEditorOpen ? (
              /* TEMPLATE EDITOR FORM */
              <form
                onSubmit={handleSaveSubmit}
                className="bg-[#0D1117] border border-amber-500/40 p-4 rounded-sm space-y-4 shadow-xl text-left"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                    <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider flex items-center gap-1.5">
                      <Edit3 className="h-3.5 w-3.5 text-amber-400" />
                      {editingId ? "Edit WhatsApp Outreach Snippet" : "Create New Outreach Snippet"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="text-slate-400 hover:text-white text-xs font-mono"
                  >
                    Cancel ✕
                  </button>
                </div>

                {/* Title and Category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                      Snippet Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. VIP Home Massage First-Time Offer..."
                      className="w-full bg-[#07090D] border border-slate-800 text-xs font-mono text-white px-3 py-2 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                      Category *
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as any)}
                      className="w-full bg-[#07090D] border border-slate-800 text-xs font-mono text-slate-200 px-3 py-2 outline-none focus:border-amber-400"
                    >
                      <option value="Booking">Booking</option>
                      <option value="Pricing">Pricing</option>
                      <option value="Location">Location</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="VIP Home Service">VIP Home Service</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>

                {/* Target Service Type Selection with Auto-Detect */}
                <div className="bg-[#07090D] border border-slate-800 p-3 rounded-sm space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <SlidersHorizontal className="h-3 w-3 text-amber-400" />
                      <span className="font-bold text-amber-300 uppercase">
                        Selected Service Type (Auto-Suggest Context) *
                      </span>
                    </div>
                    {activeLead && (
                      <button
                        type="button"
                        onClick={() => setFormServiceType(detectServiceTypeFromLead(activeLead.productOfInterest))}
                        className="text-[9px] font-mono text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-xs flex items-center gap-1 transition"
                        title="Sync service type with active lead's requested service"
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        Auto-Detect from Active Lead: {activeLead.name}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {SERVICE_TYPE_CONFIGS.map((st) => {
                      const isSelected = formServiceType === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setFormServiceType(st.id)}
                          className={`text-left p-2 border transition rounded-xs flex flex-col justify-between ${
                            isSelected
                              ? "bg-amber-500/15 border-amber-400 text-white shadow-sm ring-1 ring-amber-400/40"
                              : "bg-[#0D1117] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-mono font-bold ${isSelected ? "text-amber-300" : "text-slate-300"}`}>
                              {st.label}
                            </span>
                            {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />}
                          </div>
                          <span className="text-[9px] text-slate-500 truncate mt-0.5" dir="rtl">
                            {st.labelAr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[9px] font-mono text-slate-500">
                    ℹ️ {autoSuggestAnalysis.serviceConfig.description}
                  </p>
                </div>

                {/* Auto-Suggest & Missing Placeholders Alert Banner */}
                <div
                  className={`p-3 rounded-sm border transition-all space-y-2.5 ${
                    autoSuggestAnalysis.status === "critical_missing"
                      ? "bg-rose-950/25 border-rose-500/50 text-rose-200"
                      : autoSuggestAnalysis.status === "recommended_missing"
                      ? "bg-amber-950/25 border-amber-500/50 text-amber-200"
                      : "bg-emerald-950/20 border-emerald-500/40 text-emerald-200"
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      {autoSuggestAnalysis.status === "critical_missing" ? (
                        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 animate-pulse" />
                      ) : autoSuggestAnalysis.status === "recommended_missing" ? (
                        <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      )}
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <span>Auto-Suggest Engine</span>
                          <span
                            className={`text-[8.5px] px-1.5 py-0.2 rounded-full font-bold border ${
                              autoSuggestAnalysis.status === "critical_missing"
                                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                                : autoSuggestAnalysis.status === "recommended_missing"
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            }`}
                          >
                            {autoSuggestAnalysis.completenessScore}% Optimized for {autoSuggestAnalysis.serviceConfig.label}
                          </span>
                        </div>
                        <p className="text-[9.5px] font-sans text-slate-300 mt-0.5" dir="rtl">
                          {autoSuggestAnalysis.statusMessageAr}
                        </p>
                      </div>
                    </div>

                    {(autoSuggestAnalysis.missingRequired.length > 0 || autoSuggestAnalysis.missingRecommended.length > 0) && (
                      <button
                        type="button"
                        onClick={handleAutoInsertAllMissing}
                        className="bg-amber-500 hover:bg-amber-400 text-black text-[9.5px] font-mono font-bold uppercase px-2.5 py-1 rounded-xs transition flex items-center gap-1.5 shadow-md shadow-amber-500/10 shrink-0"
                        title="Auto-insert all missing placeholders in a natural contextual sentence"
                      >
                        <Wand2 className="h-3 w-3 stroke-[2.5]" />
                        Auto-Insert All Missing ({autoSuggestAnalysis.missingRequired.length + autoSuggestAnalysis.missingRecommended.length})
                      </button>
                    )}
                  </div>

                  {/* Missing Tags Breakdown with Contextual Reasons & One-Click Insert */}
                  {(autoSuggestAnalysis.missingRequired.length > 0 || autoSuggestAnalysis.missingRecommended.length > 0) && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                      <div className="text-[9px] font-mono text-slate-400 flex items-center gap-1">
                        <span>Missing Placeholders for <strong>{autoSuggestAnalysis.serviceConfig.label}</strong>:</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[...autoSuggestAnalysis.missingRequired, ...autoSuggestAnalysis.missingRecommended].map((ph) => {
                          const isRequired = ph.priority === "required";
                          return (
                            <div
                              key={ph.tag}
                              className={`p-2 rounded-xs border text-left flex flex-col justify-between space-y-1.5 transition ${
                                isRequired
                                  ? "bg-rose-950/40 border-rose-500/40 hover:border-rose-400/80"
                                  : "bg-amber-950/30 border-amber-500/40 hover:border-amber-400/80"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-[11px] font-mono font-bold ${isRequired ? "text-rose-300" : "text-amber-300"}`}>
                                    {ph.tag}
                                  </span>
                                  <span className="text-[8.5px] font-mono text-slate-400">({ph.label})</span>
                                </div>
                                <span
                                  className={`text-[7.5px] font-mono font-bold uppercase px-1 py-0.2 rounded-xs border ${
                                    isRequired
                                      ? "bg-rose-500/25 text-rose-300 border-rose-500/50"
                                      : "bg-amber-500/25 text-amber-300 border-amber-500/50"
                                  }`}
                                >
                                  {isRequired ? "Required" : "Recommended"}
                                </span>
                              </div>

                              {/* Reason Why Relevant to this Service Type */}
                              <p className="text-[8.5px] font-sans text-slate-300 leading-tight">
                                💡 <span className="text-slate-400">{ph.reason}</span>
                              </p>
                              <p className="text-[8.5px] font-sans text-amber-200/80 leading-tight text-right" dir="rtl">
                                {ph.reasonAr}
                              </p>

                              {/* Quick Action Buttons */}
                              <div className="flex items-center gap-1.5 pt-1 border-t border-slate-800/60 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleInsertPlaceholder(ph.tag)}
                                  className="text-[8.5px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-2 py-0.5 rounded-xs transition flex items-center gap-1"
                                  title={`Insert ${ph.tag} tag`}
                                >
                                  <Plus className="h-2.5 w-2.5" /> Tag Only
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertContextualPhrase(ph.suggestedContextAr)}
                                  className={`text-[8.5px] font-mono font-bold px-2 py-0.5 rounded-xs transition flex items-center gap-1 ${
                                    isRequired
                                      ? "bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/40"
                                      : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40"
                                  }`}
                                  title={`Insert with contextual Arabic phrase: "${ph.suggestedContextAr}"`}
                                >
                                  <Wand2 className="h-2.5 w-2.5" /> + Phrase: "{ph.suggestedContextAr}"
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dynamic Placeholders Toolbar with Service Relevance Badges */}
                <div className="bg-[#07090D] border border-slate-800/90 p-3 rounded-sm space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-amber-400 font-bold uppercase flex items-center gap-1">
                      <Tag className="h-3 w-3" /> Placeholders Toolbar for {autoSuggestAnalysis.serviceConfig.label}:
                    </span>
                    <span className="text-slate-500">Click to insert tag or view relevance</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {autoSuggestAnalysis.serviceConfig.placeholders.map((item) => {
                      const isPresent = isPlaceholderPresent(formText, item.tag);
                      const isRequired = item.priority === "required";
                      const isRecommended = item.priority === "recommended";

                      return (
                        <button
                          key={item.tag}
                          type="button"
                          onClick={() => handleInsertPlaceholder(item.tag)}
                          className={`text-[10px] font-mono p-1.5 text-left transition flex flex-col justify-between group rounded-xs border ${
                            isPresent
                              ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/30"
                              : isRequired
                              ? "bg-rose-950/20 border-rose-500/60 text-rose-300 hover:bg-rose-950/30 ring-1 ring-rose-500/20"
                              : isRecommended
                              ? "bg-amber-950/20 border-amber-500/40 text-amber-300 hover:bg-amber-950/30"
                              : "bg-[#0D1117] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                          }`}
                          title={`Click to insert ${item.tag} • ${item.reason}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold">
                              {isPresent ? "✓" : "+"} {item.tag}
                            </span>
                            <span
                              className={`text-[7.5px] font-mono uppercase px-1 py-0.2 rounded-xs border ${
                                isPresent
                                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 font-bold"
                                  : isRequired
                                  ? "bg-rose-500/20 text-rose-400 border-rose-500/40 font-bold animate-pulse"
                                  : isRecommended
                                  ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                                  : "bg-slate-800 text-slate-500 border-slate-700"
                              }`}
                            >
                              {isPresent ? "Present" : isRequired ? "Missing (Req)" : isRecommended ? "Missing" : "Optional"}
                            </span>
                          </div>
                          <span className="text-[8.5px] text-slate-500 truncate mt-0.5">
                            {item.label} • <span className="opacity-70">{item.example}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Message Textarea */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-mono uppercase text-slate-400 block font-bold">
                      WhatsApp Message Body (Arabic / English) *
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateAiSnippet}
                      disabled={isAiGenerating}
                      className="text-[9.5px] font-mono uppercase text-amber-400 hover:text-amber-300 flex items-center gap-1 border border-amber-500/30 px-2 py-0.5 bg-amber-500/10 transition"
                    >
                      <Sparkles className={`h-3 w-3 ${isAiGenerating ? "animate-spin" : ""}`} />
                      {isAiGenerating ? "Crafting Copy..." : "Draft with AI Copywriter"}
                    </button>
                  </div>

                  <textarea
                    required
                    rows={5}
                    value={formText}
                    onChange={(e) => setFormText(e.target.value)}
                    placeholder="Type pre-written WhatsApp outreach message using placeholders like {lead_name}, {service_type}, {company}, {pricing}, {booking_time}..."
                    className="w-full bg-[#07090D] border border-slate-800 text-xs font-sans text-white p-3 outline-none focus:border-amber-400 resize-none leading-relaxed"
                    dir="rtl"
                  />
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                    <span>Characters: {formText.length} • Words: {formText.trim().split(/\s+/).filter(Boolean).length}</span>
                    <span className="text-amber-400/80">Supports RTL Arabic & LTR formatting</span>
                  </div>
                </div>

                {/* Live Interpolated Preview Box */}
                <div className="bg-[#05070A] border border-slate-800 p-3 rounded-sm space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                      <Eye className="h-3 w-3" /> Live Dynamic Preview for {activeLead?.name || "Client"}:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewMode("interpolated")}
                        className={`text-[8.5px] uppercase px-1.5 py-0.5 border ${
                          previewMode === "interpolated"
                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}
                      >
                        Filled Data
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode("raw")}
                        className={`text-[8.5px] uppercase px-1.5 py-0.5 border ${
                          previewMode === "raw"
                            ? "bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}
                      >
                        Raw Tags
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#0B141A] border border-slate-800/80 p-3 text-xs font-sans text-slate-200 leading-relaxed rounded-sm shadow-inner min-h-[60px]" dir="rtl">
                    {previewMode === "interpolated" ? (
                      replaceDynamicPlaceholders(formText || "Preview text will appear here as you type...", activeLead)
                    ) : (
                      formText || "No content"
                    )}
                  </div>
                </div>

                {/* Form Footer Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <label className="flex items-center gap-2 text-xs font-mono text-amber-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formFavorite}
                      onChange={(e) => setFormFavorite(e.target.checked)}
                      className="accent-amber-500 h-3.5 w-3.5"
                    />
                    Mark as Favorite Snippet
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditorOpen(false)}
                      className="px-3 py-1.5 text-xs font-mono uppercase text-slate-400 hover:text-white transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase px-4 py-1.5 transition shadow-lg shadow-amber-500/10"
                    >
                      {editingId ? "Save Changes" : "Save Snippet"}
                    </button>
                  </div>
                </div>
              </form>
            ) : null}

            {/* SNIPPETS LIST */}
            <div className="space-y-3">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-16 bg-[#0D1117] border border-slate-800/90 rounded-sm space-y-3">
                  <Bookmark className="h-8 w-8 text-slate-700 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-slate-300 uppercase">
                      No matching WhatsApp snippets found
                    </p>
                    <p className="text-[10px] font-mono text-slate-500">
                      Try adjusting search terms, selected category, or create a new template.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenNew()}
                    className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase px-3.5 py-1.5 inline-flex items-center gap-1.5 transition"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[3]" /> Create New Snippet
                  </button>
                </div>
              ) : (
                filteredTemplates.map((tpl) => {
                  const categoryBadge = getCategoryColor(tpl.category);
                  const formattedText = replaceDynamicPlaceholders(tpl.text, activeLead);

                  // Evaluate template against active inspection service
                  const tplServiceId = tpl.targetServiceType
                    ? (SERVICE_TYPE_CONFIGS.find((c) => c.label === tpl.targetServiceType)?.id || activeInspectionService)
                    : (tpl.category === "VIP Home Service" ? "VIP_HOME" : activeInspectionService);
                  
                  const cardAnalysis = analyzeTemplatePlaceholders(tpl.text, tplServiceId);

                  return (
                    <div
                      key={tpl.id}
                      className="bg-[#0D1117] border border-slate-800 hover:border-slate-700 p-3.5 rounded-sm space-y-2.5 transition group"
                    >
                      {/* Card Top Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(tpl.id)}
                            title={tpl.isFavorite ? "Remove from favorites" : "Add to favorites"}
                            className="text-slate-600 hover:text-amber-400 transition"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                tpl.isFavorite
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-600 hover:text-amber-400"
                              }`}
                            />
                          </button>
                          <div>
                            <h4 className="text-xs font-mono font-bold text-white group-hover:text-amber-300 transition">
                              {tpl.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.2 border uppercase ${categoryBadge}`}>
                                {tpl.category}
                              </span>
                              <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.2 border uppercase ${getServiceBadgeColor(tplServiceId)}`}>
                                {cardAnalysis.serviceConfig.label}
                              </span>
                              <span className="text-[8.5px] font-mono text-slate-500">
                                Used {tpl.usageCount} times
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyText(tpl)}
                            className="text-[9px] font-mono text-slate-400 hover:text-white bg-[#07090D] border border-slate-800 px-2 py-1 flex items-center gap-1 transition"
                            title="Copy interpolated message to clipboard"
                          >
                            {copiedId === tpl.id ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                                <span className="text-emerald-400 font-bold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(tpl)}
                            className="text-[9px] font-mono text-slate-400 hover:text-amber-300 bg-[#07090D] border border-slate-800 px-2 py-1 flex items-center gap-1 transition"
                            title="Edit snippet and view auto-suggestions"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDuplicate(tpl)}
                            className="text-[9px] font-mono text-slate-400 hover:text-blue-300 bg-[#07090D] border border-slate-800 px-1.5 py-1 transition"
                            title="Clone / Duplicate snippet"
                          >
                            <Copy className="h-3 w-3 text-slate-500" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteTemplate(tpl.id)}
                            className="text-[9px] font-mono text-slate-500 hover:text-rose-400 bg-[#07090D] border border-slate-800 px-1.5 py-1 transition"
                            title="Delete snippet"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Rendered Arabic / English Body */}
                      <div className="bg-[#070A0E] border border-slate-850 p-2.5 rounded-sm space-y-1.5">
                        <div className="flex items-center justify-between text-[8px] font-mono text-slate-500">
                          <span>Dynamic Preview ({activeLead ? `for ${activeLead.name}` : "Generic"})</span>
                          <span className="text-amber-400">WhatsApp Bubble</span>
                        </div>
                        <p className="text-xs font-sans text-slate-200 leading-relaxed text-right" dir="rtl">
                          {formattedText}
                        </p>
                      </div>

                      {/* Auto-Suggest Service Relevance Status on Card */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-850/80 text-[9px] font-mono flex-wrap gap-2">
                        {cardAnalysis.missingRequired.length === 0 && cardAnalysis.missingRecommended.length === 0 ? (
                          <div className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-xs">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>100% Ready for {cardAnalysis.serviceConfig.label}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-xs border flex items-center gap-1 ${
                                cardAnalysis.missingRequired.length > 0
                                  ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                                  : "bg-amber-500/15 text-amber-300 border-amber-500/40"
                              }`}
                            >
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Missing for {cardAnalysis.serviceConfig.label}:{" "}
                              <strong className="underline">
                                {[...cardAnalysis.missingRequired, ...cardAnalysis.missingRecommended]
                                  .map((m) => m.tag)
                                  .join(", ")}
                              </strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(tpl)}
                              className="text-amber-300 hover:text-amber-200 underline font-bold"
                            >
                              Fix in Editor →
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleApply(tpl)}
                          className="bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold uppercase text-[10px] px-3 py-1.5 flex items-center gap-1.5 transition shadow-lg shadow-emerald-500/10 ml-auto"
                        >
                          <Send className="h-3 w-3 stroke-[2.5]" />
                          Insert into WhatsApp Chat
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Drawer Bottom Footer Summary */}
          <div className="bg-[#0A0C10] border-t border-slate-800 px-4 py-2.5 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>
                Showing <strong className="text-white">{filteredTemplates.length}</strong> of{" "}
                <strong className="text-white">{templates.length}</strong> snippets
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenNew()}
                className="text-amber-400 hover:underline flex items-center gap-1 font-bold"
              >
                + Add New Template
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
