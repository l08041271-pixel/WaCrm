import React, { useState } from "react";
import {
  FileSpreadsheet,
  Layers,
  Sparkles,
  Play,
  CheckCircle2,
  ListFilter,
  X,
  RefreshCw,
  Plus,
  Table,
  UploadCloud,
  FileCheck,
  Send,
  Database
} from "lucide-react";
import { sampleSheetData } from "../initialData";
import { Lead } from "../types";

interface SheetCampaignProps {
  onAddBulkLeads: (newLeads: Partial<Lead>[]) => void;
  onLogActivity: (category: "broadcast", message: string, level: "info" | "success" | "warning") => void;
  onGenerateAIDraft: (lead: any, tone: string) => Promise<string>;
}

export default function SheetCampaign({ onAddBulkLeads, onLogActivity, onGenerateAIDraft }: SheetCampaignProps) {
  const [sheetInput, setSheetInput] = useState<string>(
    sampleSheetData.map((row) => `${row.Name}, ${row.Phone}, ${row.Industry}, ${row.Product}`).join("\n")
  );
  const [parsedRows, setParsedRows] = useState<any[]>(() => [...sampleSheetData]);
  const [templateText, setTemplateText] = useState<string>(
    "Hi {{name}}! Hope your team is doing great. I saw your active work in {{industry}}. Let's look at how our {{product}} can automate your WhatsApp inbox. Ready for a quick demo?"
  );
  
  // Sending simulation states
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const [totalToSend, setTotalToSend] = useState(0);
  const [activeRecipient, setActiveRecipient] = useState<string | null>(null);
  const [sendingLogs, setSendingLogs] = useState<string[]>([]);
  const [isPersonalizing, setIsPersonalizing] = useState(false);

  // Parse raw pasted CSV/text into rows
  const handleParseSheet = () => {
    try {
      const lines = sheetInput.split("\n").filter((l) => l.trim() !== "");
      const newRows = lines.map((line) => {
        const parts = line.split(",").map((p) => p.trim());
        return {
          Name: parts[0] || "Unknown Client",
          Phone: parts[1] || "+1 (555) 000-0000",
          Industry: parts[2] || "Business",
          Product: parts[3] || "Core Automator"
        };
      });
      setParsedRows(newRows);
      onLogActivity("broadcast", `Spreadsheet parsed successfully. Found ${newRows.length} rows.`, "success");
    } catch (err) {
      onLogActivity("broadcast", "Failed to parse pasted sheet. Please check the comma-delimited format.", "warning");
    }
  };

  // Replace tags in templates with row variables
  const getPersonalizedMsg = (row: any, template: string) => {
    let msg = template;
    msg = msg.replace(/\{\{name\}\}/gi, row.Name);
    msg = msg.replace(/\{\{industry\}\}/gi, row.Industry);
    msg = msg.replace(/\{\{product\}\}/gi, row.Product);
    return msg;
  };

  // Personalize each row using Gemini (or template replace fallback)
  const handleAIPersonalize = async () => {
    setIsPersonalizing(true);
    onLogActivity("broadcast", "Requesting server-side AI personalized templates for sheet contacts...", "info");
    
    const updatedRows = [...parsedRows];
    for (let i = 0; i < updatedRows.length; i++) {
      const row = updatedRows[i];
      try {
        const draft = await onGenerateAIDraft(
          {
            name: row.Name,
            company: row.Name + " Corp",
            industry: row.Industry,
            productOfInterest: row.Product,
            notes: `Bulk marketing target. Industry focuses on ${row.Industry}.`
          } as Lead,
          "friendly"
        );
        updatedRows[i] = {
          ...row,
          customMsg: draft
        };
      } catch (err) {
        // Fallback simple templating
        updatedRows[i] = {
          ...row,
          customMsg: getPersonalizedMsg(row, templateText)
        };
      }
    }
    setParsedRows(updatedRows);
    setIsPersonalizing(false);
    onLogActivity("broadcast", "Personalized copies computed successfully for all recipients.", "success");
  };

  // Run bulk dispatch sequence
  const handleStartCampaign = () => {
    if (parsedRows.length === 0) return;
    setIsSending(true);
    setSentCount(0);
    setTotalToSend(parsedRows.length);
    setActiveRecipient(parsedRows[0].Name);
    setSendingLogs([]);

    onLogActivity("broadcast", `Bulk campaign started for ${parsedRows.length} contacts via Sheet dispatch.`, "info");

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex >= parsedRows.length) {
        clearInterval(interval);
        setIsSending(false);
        setActiveRecipient(null);
        onLogActivity("broadcast", `Bulk Campaign complete. Sent ${parsedRows.length} messages. 0 failures.`, "success");

        // Sync new leads into the CRM
        const leadsToSync: Partial<Lead>[] = parsedRows.map((row) => ({
          name: row.Name,
          phone: row.Phone,
          company: `${row.Name} Ventures`,
          industry: row.Industry,
          productOfInterest: row.Product,
          status: "New",
          engagementScore: 55,
          optIn: true,
          notes: `Added automatically via bulk sheet marketing campaign.\nSent template: "${row.customMsg || getPersonalizedMsg(row, templateText)}"`,
          chatHistory: [
            {
              id: `msg-camp-${Date.now()}-${row.Name}`,
              sender: "agent",
              text: row.customMsg || getPersonalizedMsg(row, templateText),
              timestamp: new Date().toISOString(),
              status: "delivered"
            }
          ]
        }));
        onAddBulkLeads(leadsToSync);
        return;
      }

      const row = parsedRows[currentIndex];
      const messageText = row.customMsg || getPersonalizedMsg(row, templateText);
      const timestamp = new Date().toLocaleTimeString();

      setSendingLogs((prev) => [
        `[${timestamp}] COMPILING: Generating individualized payload for '${row.Name}'`,
        `[${timestamp}] OUTGOING: Routing payload to gateway phone: ${row.Phone}`,
        `[${timestamp}] DISPATCHED: WhatsApp campaign message sent to ${row.Name}!`,
        ...prev
      ]);

      setSentCount(currentIndex + 1);
      currentIndex++;
      if (currentIndex < parsedRows.length) {
        setActiveRecipient(parsedRows[currentIndex].Name);
      }
    }, 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="sheets-bulk-campaign-container">
      {/* LEFT COLUMN: raw sheets parsing inputs */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        <div className="border border-slate-800 bg-[#0D1117] p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Pasted Spreadsheet CSV
            </h3>
          </div>
          <p className="text-[10px] text-slate-500 font-mono mb-2 leading-relaxed">
            Format: <span className="text-slate-350">Name, Phone, Industry, Product</span>. One record per line.
          </p>

          <textarea
            value={sheetInput}
            onChange={(e) => setSheetInput(e.target.value)}
            rows={6}
            placeholder="Sarah Jenkins, +1 555-0111, Real Estate, Lead Automator"
            className="w-full bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-slate-300 p-2.5 outline-none focus:border-emerald-500 resize-none"
          />

          <button
            onClick={handleParseSheet}
            className="w-full mt-3 bg-slate-900 hover:bg-slate-850 border border-slate-850 text-slate-300 hover:text-white px-4 py-2 text-xs font-mono font-bold uppercase transition flex items-center justify-center gap-1.5"
          >
            <Table className="h-3.5 w-3.5 text-emerald-400" />
            Parse Sheet Data
          </button>
        </div>

        {/* Campaign custom templates */}
        <div className="border border-slate-800 bg-[#0D1117] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Campaign Template
            </h3>
          </div>
          <p className="text-[10px] text-slate-500 font-mono mb-2 leading-relaxed">
            Variables: <span className="text-emerald-400 font-bold">{"{{name}}"}</span>,{" "}
            <span className="text-emerald-400 font-bold">{"{{industry}}"}</span>,{" "}
            <span className="text-emerald-400 font-bold">{"{{product}}"}</span>.
          </p>

          <textarea
            value={templateText}
            onChange={(e) => setTemplateText(e.target.value)}
            rows={5}
            placeholder="Hi {{name}}! Our new workflows can speed up {{industry}}..."
            className="w-full bg-[#0A0C10] border border-slate-800 text-[10px] font-mono text-slate-300 p-2.5 outline-none focus:border-emerald-500 resize-none"
          />
        </div>
      </div>

      {/* RIGHT COLUMN: Table preview and simulation log */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        {/* Table representation */}
        <div className="border border-slate-800 bg-[#0D1117] p-4 flex-1 flex flex-col min-h-[320px]">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Database className="h-4.5 w-4.5 text-emerald-400" />
              <h3 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                Recipients Preview Table ({parsedRows.length} records)
              </h3>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleAIPersonalize}
                disabled={isPersonalizing || isSending || parsedRows.length === 0}
                className="bg-slate-900 hover:bg-slate-850 border border-slate-800 px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 hover:text-amber-300 disabled:opacity-40 flex items-center gap-1"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                {isPersonalizing ? "Computing AI..." : "AI Personalize"}
              </button>
              <button
                onClick={handleStartCampaign}
                disabled={isSending || isPersonalizing || parsedRows.length === 0}
                className="bg-emerald-500 hover:bg-emerald-600 text-black px-4 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider disabled:opacity-40 flex items-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5 shrink-0 fill-black" />
                Run Campaign
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto border border-slate-850 bg-[#0A0C10]">
            <table className="w-full text-left border-collapse font-mono text-[10px]">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0D1117] text-slate-400 uppercase">
                  <th className="p-2.5 font-semibold">Name</th>
                  <th className="p-2.5 font-semibold">Phone</th>
                  <th className="p-2.5 font-semibold">Industry</th>
                  <th className="p-2.5 font-semibold">Product</th>
                  <th className="p-2.5 font-semibold w-1/2">Personalized Copy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-300">
                {parsedRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/40">
                    <td className="p-2.5 font-bold text-white">{row.Name}</td>
                    <td className="p-2.5 text-slate-400">{row.Phone}</td>
                    <td className="p-2.5">{row.Industry}</td>
                    <td className="p-2.5 text-emerald-400">{row.Product}</td>
                    <td className="p-2.5 text-slate-400 break-words leading-relaxed bg-[#0F172A]/10 italic">
                      {row.customMsg || getPersonalizedMsg(row, templateText)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic dispatch logs and progress bar */}
        {(isSending || sendingLogs.length > 0) && (
          <div className="border border-slate-800 bg-[#0D1117] p-4 font-mono">
            <div className="flex justify-between items-center mb-2.5 text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Send className="h-3.5 w-3.5 text-emerald-400" />
                Campaign Dispatch Progress:
              </span>
              <span className="text-white font-bold">
                {sentCount} / {totalToSend} Sent
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-900 h-2 border border-slate-800 mb-3 overflow-hidden">
              <div
                className="bg-emerald-500 h-full transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                style={{ width: `${(sentCount / totalToSend) * 100}%` }}
              ></div>
            </div>

            {/* Terminal Activity Logs */}
            <div className="bg-[#0A0C10] border border-slate-850 p-3 h-32 overflow-y-auto text-[10px] text-emerald-500/80 space-y-1.5">
              {activeRecipient && (
                <div className="text-amber-400 flex items-center gap-2 animate-pulse font-bold mb-1 border-b border-slate-850 pb-1">
                  <RefreshCw className="h-3 w-3 animate-spin text-amber-500" />
                  DISPATCHING: Active connection: {activeRecipient}
                </div>
              )}
              {sendingLogs.map((log, i) => (
                <div key={i} className="leading-tight">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
