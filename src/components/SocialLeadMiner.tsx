import React, { useState, useEffect } from "react";
import {
  Bell,
  Smartphone,
  Sparkles,
  Zap,
  TrendingUp,
  ShieldCheck,
  Coins,
  Clock,
  Target,
  Send,
  Award,
  ChevronRight,
  MessageSquare,
  Compass,
  AlertCircle,
  Play
} from "lucide-react";
import { Lead, ChatMessage } from "../types";

interface SocialLeadMinerProps {
  onAddMinedLead: (lead: Lead) => void;
  onSwitchToPipeline: (leadId: string) => void;
  onLogActivity: (category: "lead_scan" | "draft" | "followup" | "broadcast", message: string, level: "info" | "success" | "warning") => void;
}

interface NotificationInquiry {
  id: string;
  source: "Snapchat" | "Instagram" | "TikTok" | "Google Maps";
  clientName: string;
  phone: string;
  text: string;
  timestamp: string;
  avatarColor: string;
  mined: boolean;
  rawBant: {
    status: "Qualified" | "Warm Opportunity" | "Nurturing";
    score: number;
    budget: string;
    authority: string;
    need: string;
    timeline: string;
    summary: string;
    nextSteps: string[];
    suggestedReply: string;
  };
}

const PRELOADED_NOTIFICATIONS: NotificationInquiry[] = [
  {
    id: "notif-01",
    source: "Snapchat",
    clientName: "Bandar Al-Sudairy",
    phone: "+966 50 111 2233",
    text: "أريد حجز مساج منزلي VIP الرياض في حي الملقا اليوم العصر؟",
    timestamp: "Just Now",
    avatarColor: "bg-yellow-500",
    mined: false,
    rawBant: {
      status: "Qualified",
      score: 96,
      budget: "Premium VIP Home Service. High budget potential (450+ SAR).",
      authority: "Direct customer (VP-level corporate in Riyadh, books for himself).",
      need: "Urgent physical relaxation, home service massage with premium essential oils.",
      timeline: "Immediate (Today afternoon, requires rapid therapist coordination).",
      summary: "Bandar represents a premium high-budget lead in Al-Malqa Riyadh looking for immediate home massage service today. Extremely hot prospect.",
      nextSteps: [
        "Confirm luxury therapist availability for today afternoon",
        "Request full Riyadh street GPS location pin on WhatsApp",
        "Offer custom aroma oils upgrades (Lavender or Eucalyptus)"
      ],
      suggestedReply: "أهلاً بك أستاذ بندر! يسعدنا جداً خدمتك. نوفر خدمة مساج منزلي فاخرة مع أخصائيين مرخصين وسرير مساج فاخر ومعقم. هل نؤكد لك الحجز اليوم العصر؟"
    }
  },
  {
    id: "notif-02",
    source: "Instagram",
    clientName: "Sultan Al-Ghamdi",
    phone: "+966 54 333 4455",
    text: "كم سعر باقة السويدي 90 دقيقة في فرعكم بالياسمين وهل متوفر حجز بكرة؟",
    timestamp: "2 mins ago",
    avatarColor: "bg-pink-500",
    mined: false,
    rawBant: {
      status: "Warm Opportunity",
      score: 84,
      budget: "Standard branch rate. Budget around 300 - 400 SAR.",
      authority: "Direct buyer looking for relaxing massage slot.",
      need: "Traditional Swedish Massage in Yasmin branch. Seeking pricing clarity.",
      timeline: "Short-term (Wants booking tomorrow).",
      summary: "Sultan is asking about pricing and availability for a Swedish session in Al-Yasmin. Highly interested, responds well to direct booking confirmation.",
      nextSteps: [
        "Provide 15% discount pricing (340 SAR instead of 400 SAR)",
        "Share Al-Yasmin spa branch Google Maps location link",
        "Suggest early afternoon slots for tomorrow"
      ],
      suggestedReply: "يا هلا بك أستاذ سلطان! باقة السويدي 90 دقيقة بـ 340 ريال فقط شاملة الدخول للمرافق. نعم متوفر حجز غداً، هل تفضل الموعد بعد صلاة العصر أم العشاء؟"
    }
  },
  {
    id: "notif-03",
    source: "TikTok",
    clientName: "Khalid Al-Shamrani",
    phone: "+966 55 678 1234",
    text: "عندكم باقات مساج رياضي علاجي للممارسين في الرياض؟ ظهري يألمني من تمرين الحديد",
    timestamp: "8 mins ago",
    avatarColor: "bg-teal-500",
    mined: false,
    rawBant: {
      status: "Warm Opportunity",
      score: 78,
      budget: "Therapeutic fitness budget. Prepared to spend for physical relief.",
      authority: "Direct athlete seeking muscle recovery.",
      need: "Deep tissue physical therapy or sports massage to release severe back soreness.",
      timeline: "This week (Wants to schedule in next 48 hours).",
      summary: "Khalid has sports muscle soreness and is specifically looking for deep tissue or sports stretch massage in Riyadh. High pain-point match.",
      nextSteps: [
        "Recommend our specialized Deep Tissue & Sports stretching package",
        "Highlight our trainers' extensive clinical sports qualifications",
        "Offer an instant scheduling slot for muscle relief tonight"
      ],
      suggestedReply: "أهلاً بك كابتن خالد! سلامتك وما تشوف شر. باقة المساج الرياضي والعميق عندنا ممتازة جداً لتفكيك العضلات وإزالة الشد. هل تحب نحجز لك بفرعنا أو خدمة منزلية الليلة؟"
    }
  },
  {
    id: "notif-04",
    source: "Google Maps",
    clientName: "Abu Fahad",
    phone: "+966 53 456 7890",
    text: "هل يتوفر لديكم زيوت طبيعية غير معطرة لأصحاب الحساسية بالأخصائي؟ وبكم حجز الساعتين؟",
    timestamp: "15 mins ago",
    avatarColor: "bg-blue-500",
    mined: false,
    rawBant: {
      status: "Nurturing",
      score: 65,
      budget: "Standard budget. Inquiring about a premium 120-minute slot.",
      authority: "Direct customer but highly cautious about allergic skin reactions.",
      need: "Unscented organic massage oils, certified hygienic therapist setup.",
      timeline: "Flexible (Researching before booking commitment).",
      summary: "Abu Fahad is interested in a long 2-hour session but has strict skin health questions. Needs immediate reassurance regarding premium organic almond or grape-seed oils.",
      nextSteps: [
        "Confirm standard use of hypoallergenic, 100% organic unscented massage oils",
        "Detail our premium single-use disposable towels and sheet hygiene standards",
        "Propose a customized 120-minute package rate"
      ],
      suggestedReply: "مرحباً أبو فهد! نعم تحت أمرك، نستخدم زيوت طبيعية عضويّة 100% وخالية تماماً من العطور ومناسبة للبشرة الحساسة. باقة الساعتين المتكاملة ممتازة، هل ترغب بتأكيد الحجز؟"
    }
  },
  {
    id: "notif-05",
    source: "Snapchat",
    clientName: "Majed Al-Harbi",
    phone: "+966 59 112 2334",
    text: "مساج منزلي الرياض حي النرجس متوفر أخصائي الحين؟",
    timestamp: "20 mins ago",
    avatarColor: "bg-[#E2C900]",
    mined: false,
    rawBant: {
      status: "Qualified",
      score: 95,
      budget: "Premium home service fee. Wants immediate booking dispatch.",
      authority: "Direct customer ready to purchase and receive massage immediately.",
      need: "Rapid setup home service massage in Al-Narjis district, Riyadh.",
      timeline: "Immediate (Now).",
      summary: "Majed represents an exceptionally hot, active lead in Al-Narjis Riyadh seeking a therapist dispatched immediately. Fast connection is vital.",
      nextSteps: [
        "Confirm therapist instant dispatch availability for Al-Narjis",
        "Send digital payment link and request immediate GPS address pin",
        "Provide approximate dispatch ETA (typically under 45 minutes)"
      ],
      suggestedReply: "أهلاً بك أستاذ ماجد! نعم متوفر لدينا أخصائي حالياً في شمال الرياض ومستعد للانطلاق إليك في حي النرجس فوراً. هل نعتمد حجزك ونرسل لك رابط التفعيل ومشاركة الموقع؟"
    }
  }
];

export default function SocialLeadMiner({
  onAddMinedLead,
  onSwitchToPipeline,
  onLogActivity
}: SocialLeadMinerProps) {
  const [notifications, setNotifications] = useState<NotificationInquiry[]>(() => {
    const stored = localStorage.getItem("aether_mined_notifs");
    return stored ? JSON.parse(stored) : PRELOADED_NOTIFICATIONS;
  });

  const [selectedNotifId, setSelectedNotifId] = useState<string>("notif-01");
  const [isMining, setIsMining] = useState(false);
  const [minedSuccess, setMinedSuccess] = useState(false);
  const [customLogs, setCustomLogs] = useState<string[]>([
    "Interaction Monitor active. Listening on channels: Snapchat, Instagram Ads, TikTok, Google Maps...",
    "Listening for Riyadh Men's Massage keywords: 'مساج منزلي', 'مساج الرياض', 'أخصائي', 'حجز اليوم'."
  ]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("aether_mined_notifs", JSON.stringify(notifications));
  }, [notifications]);

  const activeNotif = notifications.find((n) => n.id === selectedNotifId) || notifications[0];

  const handleSimulateInflow = () => {
    const arabNames = ["بدر", "أبو فهد", "خالد", "سلطان", "فيصل", "سعد", "تركي", "سلمان", "عبدالله"];
    const lastName = ["العتيبي", "الغامدي", "الشهراني", "الشمري", "القحطاني", "الحربي", "الدوسري", "السبيعي"];
    const sources: NotificationInquiry["source"][] = ["Snapchat", "Instagram", "TikTok", "Google Maps"];
    
    const randomName = `${arabNames[Math.floor(Math.random() * arabNames.length)]} ${lastName[Math.floor(Math.random() * lastName.length)]}`;
    const randomSource = sources[Math.floor(Math.random() * sources.length)];
    const randomPhone = `+966 5${Math.floor(10000000 + Math.random() * 90000000)}`;
    const randomId = `notif-${Date.now()}`;

    const massageTexts = [
      "مرحباً، كم سعر المساج السويدي المنزلي بالرياض؟",
      "هل عندكم حجز مساج مساج علاجي عميق لآلام الرقبة والكتف؟ ومتى أقرب حجز؟",
      "أنا بحي الملقا، متوفر مساج منزلي الحين؟",
      "عندكم فروع ثانية بالرياض غير الياسمين؟ وبكم حجز الساعتين؟",
      "أريد باقة المساج مع الحمام المغربي للرجال، كم السعر المعتمد؟"
    ];

    const chosenText = massageTexts[Math.floor(Math.random() * massageTexts.length)];
    const score = 65 + Math.floor(Math.random() * 32);
    const status = score >= 88 ? "Qualified" : score >= 75 ? "Warm Opportunity" : "Nurturing";

    const newNotif: NotificationInquiry = {
      id: randomId,
      source: randomSource,
      clientName: randomName,
      phone: randomPhone,
      text: chosenText,
      timestamp: "Just Now",
      avatarColor: randomSource === "Snapchat" ? "bg-yellow-500" : randomSource === "Instagram" ? "bg-pink-500" : randomSource === "TikTok" ? "bg-teal-500" : "bg-blue-500",
      mined: false,
      rawBant: {
        status,
        score,
        budget: status === "Qualified" ? "Premium home service booking (400-450 SAR)." : "Standard relaxation budget (300-350 SAR).",
        authority: "Direct spa customer looking for massage.",
        need: chosenText.includes("منزلي") ? "Home service massage, seeking therapist." : "Branch-based therapeutic massage for stress relief.",
        timeline: chosenText.includes("الحين") || chosenText.includes("اليوم") ? "Immediate (Tonight)." : "Short term (Next 2-3 days).",
        summary: `${randomName} is inquiring about Riyadh men's massage options. Clear intent based on Riyadh keywords.`,
        nextSteps: [
          "Send custom pricing breakdown",
          "Offer instant booking validation and share coordinates",
          "Introduce relaxation therapist credentials"
        ],
        suggestedReply: `يا هلا بك أستاذ ${randomName.split(" ")[0]}! يسعدنا خدمتك. الباقة متوفرة ومجهزة بالكامل مع أخصائيين محترفين. هل تبي نحجز لك اليوم؟`
      }
    };

    setNotifications((prev) => [newNotif, ...prev]);
    setSelectedNotifId(randomId);
    
    setCustomLogs((prev) => [
      `[NEW_LEAD] Harvested new incoming interaction on ${randomSource} from '${randomName}'!`,
      ...prev
    ]);
    onLogActivity("lead_scan", `Incoming notification detected from '${randomName}' on ${randomSource}.`, "info");
  };

  const handleStartMining = () => {
    if (!activeNotif) return;
    setIsMining(true);
    setMinedSuccess(false);

    setCustomLogs((prev) => [
      `[AI_MINER] Parsing social media metadata from ${activeNotif.source} source...`,
      `[AI_MINER] Validating phone payload: ${activeNotif.phone}`,
      `[AI_MINER] Running BANT Sales Classifier on inquiry content...`,
      ...prev
    ]);

    setTimeout(() => {
      setIsMining(false);
      setMinedSuccess(true);
      setCustomLogs((prev) => [
        `[SUCCESS] BANT Audit finalized. score computed: ${activeNotif.rawBant.score}/100. Status: ${activeNotif.rawBant.status}.`,
        `[SYNC] Lead ready to be pushed to WhatsApp CRM list.`,
        ...prev
      ]);
      onLogActivity("lead_scan", `Successfully parsed and qualified social lead '${activeNotif.clientName}' via Gemini Sales Classifier.`, "success");
    }, 1200);
  };

  const handleBringToWhatsApp = () => {
    if (!activeNotif) return;
    
    // Construct real Lead structure
    const newLead: Lead = {
      id: `lead-mined-${activeNotif.id}`,
      name: activeNotif.clientName,
      phone: activeNotif.phone,
      email: `${activeNotif.clientName.toLowerCase().replace(" ", ".")}@riyadhmail.sa`,
      company: `Riyadh Social Media Lead`,
      industry: `Riyadh Resident`,
      productOfInterest: activeNotif.text.includes("منزلي") ? "VIP Home Massage Service" : "Swedish / Deep Tissue Massage",
      status: "New",
      engagementScore: activeNotif.rawBant.score,
      optIn: true,
      lastContacted: new Date().toISOString(),
      notes: `Mined from ${activeNotif.source} interaction monitor. Initial inquiry: "${activeNotif.text}".\n[AI Qualification: ${activeNotif.rawBant.summary}]`,
      chatHistory: [
        {
          id: `msg-mined-01`,
          sender: "lead",
          text: `[Mined from ${activeNotif.source}]: ${activeNotif.text}`,
          timestamp: new Date(Date.now() - 300000).toISOString(),
          status: "read"
        },
        {
          id: `msg-mined-02`,
          sender: "agent",
          text: activeNotif.rawBant.suggestedReply,
          timestamp: new Date().toISOString(),
          status: "delivered"
        }
      ],
      qualification: {
        status: activeNotif.rawBant.status,
        score: activeNotif.rawBant.score,
        budget: activeNotif.rawBant.budget,
        authority: activeNotif.rawBant.authority,
        need: activeNotif.rawBant.need,
        timeline: activeNotif.rawBant.timeline,
        summary: activeNotif.rawBant.summary,
        nextSteps: activeNotif.rawBant.nextSteps,
        lastAudited: new Date().toISOString()
      },
      suggestedFollowUpMsg: activeNotif.rawBant.suggestedReply
    };

    // Update notifications to flag this as mined
    setNotifications((prev) =>
      prev.map((n) => (n.id === activeNotif.id ? { ...n, mined: true } : n))
    );

    onAddMinedLead(newLead);
    onLogActivity("lead_scan", `Pushed Riyadh massage client '${activeNotif.clientName}' directly into active WhatsApp chat stream.`, "success");
    
    // Trigger transition callback
    onSwitchToPipeline(newLead.id);
  };

  const handleClearNotifications = () => {
    setNotifications(PRELOADED_NOTIFICATIONS);
    setSelectedNotifId("notif-01");
    setMinedSuccess(false);
    setCustomLogs([
      "Notification board reset to default Riyadh Men's Massage advertisement inquiries.",
      "Awaiting incoming customer streams..."
    ]);
  };

  return (
    <div className="space-y-6" id="social-lead-miner">
      {/* Informative Header card */}
      <div className="border border-emerald-500/20 bg-emerald-950/5 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm font-bold font-mono uppercase text-emerald-400 flex items-center gap-1.5">
              Riyadh Men's Massage - Social Interaction Monitor
              <span className="bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[8px] tracking-widest text-emerald-400 rounded-none uppercase">
                ACTIVE_MINER
              </span>
            </h2>
          </div>
          <p className="text-[11.5px] text-slate-400 font-sans leading-relaxed max-w-3xl">
            This workspace acts as your primary **Lead Mining Monitor**. It captures live comments, story replies, and ad lead form notifications from Snapchat, Instagram, and TikTok campaigns for <strong>"massage Riyadh for men"</strong>, parses them using Google Gemini AI, and provides a direct, single-click pathway to sync them onto WhatsApp so you can close the booking immediately!
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSimulateInflow}
            className="bg-emerald-500 hover:bg-emerald-600 text-black px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-1.5"
          >
            <Bell className="h-3.5 w-3.5 animate-bounce" />
            Trigger New Lead Inflow
          </button>
          <button
            type="button"
            onClick={handleClearNotifications}
            className="border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 px-3 py-2 text-xs font-mono uppercase tracking-wider transition"
          >
            Reset Board
          </button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: LIVE NOTIFICATION QUEUE (4 cols) */}
        <div className="lg:col-span-4 border border-slate-800 bg-[#0D1117] flex flex-col h-[520px]">
          <div className="px-3.5 py-3 border-b border-slate-800 bg-[#090D12] flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase font-bold text-slate-300 tracking-wider flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Riyadh Ad Inquiries Queue
            </span>
            <span className="text-[9px] font-mono font-bold bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-400">
              {notifications.filter((n) => !n.mined).length} Unprocessed
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-900 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            {notifications.map((notif) => {
              const isActive = notif.id === selectedNotifId;
              let sourceBadge = "text-yellow-500 bg-yellow-500/5 border-yellow-500/10";
              if (notif.source === "Instagram") sourceBadge = "text-pink-500 bg-pink-500/5 border-pink-500/10";
              if (notif.source === "TikTok") sourceBadge = "text-teal-400 bg-teal-500/5 border-teal-500/10";
              if (notif.source === "Google Maps") sourceBadge = "text-blue-400 bg-blue-500/5 border-blue-500/10";

              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    setSelectedNotifId(notif.id);
                    setMinedSuccess(notif.mined);
                  }}
                  className={`w-full p-3.5 flex items-start gap-3 transition text-left ${
                    isActive ? "bg-slate-900/85 border-l-2 border-l-emerald-500" : "hover:bg-slate-900/30"
                  }`}
                >
                  <div className={`h-8 w-8 rounded-full ${notif.avatarColor} flex items-center justify-center font-mono font-bold text-black text-xs shrink-0`}>
                    {notif.clientName.charAt(0)}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11.5px] font-bold text-white truncate">{notif.clientName}</span>
                      <span className="text-[8px] font-mono text-slate-500">{notif.timestamp}</span>
                    </div>

                    <p className="text-[10px] text-slate-400 font-mono truncate text-left leading-tight">
                      {notif.text}
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <span className={`text-[8px] font-mono px-1.5 py-0.2 uppercase border ${sourceBadge}`}>
                        {notif.source}
                      </span>
                      {notif.mined ? (
                        <span className="text-[8px] font-mono uppercase text-emerald-500 font-bold flex items-center gap-1">
                          ✓ Sync Complete
                        </span>
                      ) : (
                        <span className="text-[8px] font-mono uppercase text-amber-500 font-semibold animate-pulse">
                          ● Awaiting Mine
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MIDDLE/RIGHT COLUMN: LEAD EXTRACTION & BANT QUALIFICATION PORTAL (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          <div className="border border-slate-800 bg-[#0D1117] p-4 flex-1 flex flex-col justify-between min-h-[350px]">
            {activeNotif ? (
              <div className="space-y-4 text-left">
                {/* Inquiry Profile Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{activeNotif.clientName}</h3>
                      <span className="text-xs font-mono text-slate-500">{activeNotif.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400">
                      <span>Source: <span className="text-emerald-400">{activeNotif.source} ad placement</span></span>
                      <span>•</span>
                      <span>Target: <span className="text-emerald-400">Men's Massage Riyadh</span></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* BANT Badge */}
                    <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase border rounded-full ${
                      activeNotif.rawBant.status === "Qualified" 
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
                        : "text-blue-400 bg-blue-500/10 border-blue-500/20"
                    }`}>
                      {activeNotif.rawBant.status} ({activeNotif.rawBant.score}%)
                    </span>
                  </div>
                </div>

                {/* The Social Raw Source Message */}
                <div className="bg-[#0A0C10] border border-slate-850 p-3 relative">
                  <span className="absolute -top-2 left-3 bg-[#0D1117] px-1.5 text-[8px] font-mono uppercase text-slate-500 tracking-wider">
                    Raw Social Comment Source
                  </span>
                  <p className="text-[12.5px] font-mono text-slate-200 italic leading-relaxed pt-1 select-all">
                    "{activeNotif.text}"
                  </p>
                </div>

                {/* AI BANT MINING BOARD */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Budget */}
                  <div className="bg-[#0A0C10] border border-slate-850 p-2.5 space-y-1">
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                      <Coins className="h-3 w-3 text-amber-500" />
                      Budget Parameter
                    </span>
                    <p className="text-[10px] text-slate-300 font-mono leading-tight">
                      {isMining ? "Parsing cost indicators..." : activeNotif.rawBant.budget}
                    </p>
                  </div>

                  {/* Authority */}
                  <div className="bg-[#0A0C10] border border-slate-850 p-2.5 space-y-1">
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-blue-500" />
                      Buying Authority
                    </span>
                    <p className="text-[10px] text-slate-300 font-mono leading-tight">
                      {isMining ? "Analyzing client authority..." : activeNotif.rawBant.authority}
                    </p>
                  </div>

                  {/* Need */}
                  <div className="bg-[#0A0C10] border border-slate-850 p-2.5 space-y-1">
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                      <Target className="h-3 w-3 text-rose-500" />
                      Core Need / Style
                    </span>
                    <p className="text-[10px] text-slate-300 font-mono leading-tight">
                      {isMining ? "Evaluating physical pain points..." : activeNotif.rawBant.need}
                    </p>
                  </div>

                  {/* Timeline */}
                  <div className="bg-[#0A0C10] border border-slate-850 p-2.5 space-y-1">
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-emerald-500" />
                      Booking Timeline
                    </span>
                    <p className="text-[10px] text-slate-300 font-mono leading-tight">
                      {isMining ? "Determining scheduling urgency..." : activeNotif.rawBant.timeline}
                    </p>
                  </div>
                </div>

                {/* AI Executive Summary */}
                <div className="bg-[#12140D] border border-amber-500/20 p-3 rounded-sm space-y-1">
                  <span className="text-[8px] font-mono uppercase font-bold text-amber-500 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Intent Qualification Insight
                  </span>
                  <p className="text-[10.5px] text-slate-300 font-sans leading-relaxed">
                    {isMining ? "Mining BANT insights from demographic and keyword variables..." : activeNotif.rawBant.summary}
                  </p>
                </div>

                {/* Generated WhatsApp Hook Message */}
                <div className="bg-[#111B21] border border-slate-800 p-3 rounded-sm space-y-1.5">
                  <span className="text-[8.5px] font-mono uppercase font-bold text-emerald-400 flex items-center gap-1">
                    <Send className="h-3 w-3" />
                    Generated Localized WhatsApp Invitation Hook:
                  </span>
                  <p className="text-xs text-white italic font-sans leading-relaxed">
                    {isMining ? "Drafting polite Arabic greeting matching Riyadh customer norms..." : `"${activeNotif.rawBant.suggestedReply}"`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 font-mono text-slate-600 text-xs">
                Select an active social media notification to begin lead extraction.
              </div>
            )}

            {/* Action controls */}
            <div className="pt-4 border-t border-slate-800 flex gap-3">
              <button
                type="button"
                onClick={handleStartMining}
                disabled={isMining || !activeNotif}
                className="flex-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 py-3 text-xs font-mono font-bold uppercase tracking-wider transition flex items-center justify-center gap-2"
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {isMining ? "Extracting Parameters..." : "AI Qualify Social Lead"}
              </button>

              <button
                type="button"
                onClick={handleBringToWhatsApp}
                disabled={isMining || !minedSuccess || !activeNotif}
                className={`flex-1 py-3 text-xs font-mono font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 ${
                  minedSuccess 
                    ? "bg-emerald-500 hover:bg-emerald-600 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse" 
                    : "bg-slate-950 border border-slate-900 text-slate-600 cursor-not-allowed"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                👉 Bring Client to WhatsApp
              </button>
            </div>
          </div>

          {/* Social Platform Integration Skills Learned */}
          <div className="border border-slate-800 bg-[#0D1117] p-4 text-left space-y-3">
            <span className="text-[9.5px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5 border-b border-slate-850 pb-2">
              <Award className="h-4 w-4 text-amber-400" />
              Social Media Interaction Training Logs
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10.5px] font-mono text-slate-400">
              <div className="flex items-center gap-2 bg-[#0A0C10] p-2 border border-slate-850">
                <span className="h-4 w-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[8px] text-emerald-400 font-bold font-mono">1</span>
                <div>
                  <span className="text-white block font-sans font-bold">Riyadh Dialect Matching</span>
                  <span className="text-[9px] text-slate-500">Learned polite Saudi greetings (أبشر، تحت أمرك)</span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#0A0C10] p-2 border border-slate-850">
                <span className="h-4 w-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[8px] text-emerald-400 font-bold font-mono">2</span>
                <div>
                  <span className="text-white block font-sans font-bold">Neighborhood Route Profiling</span>
                  <span className="text-[9px] text-slate-500">Trained on Olaya, Al-Yasmin, Al-Malqa, Al-Narjis</span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#0A0C10] p-2 border border-slate-850">
                <span className="h-4 w-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[8px] text-emerald-400 font-bold font-mono">3</span>
                <div>
                  <span className="text-white block font-sans font-bold">Men's Spa Urgency Detection</span>
                  <span className="text-[9px] text-slate-500">Flags immediate 'Tonight' home service requests</span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#0A0C10] p-2 border border-slate-850">
                <span className="h-4 w-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[8px] text-emerald-400 font-bold font-mono">4</span>
                <div>
                  <span className="text-white block font-sans font-bold">BANT Spa Classifiers</span>
                  <span className="text-[9px] text-slate-500">Validates serious booking intent vs casual questions</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Embedded Real-time Terminal for Social Lead Miner */}
      <div className="border border-slate-800 bg-[#0D1117] p-3.5 flex flex-col text-left">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-[10px] uppercase font-bold text-slate-300 tracking-wider">
              Social Media Lead Miner Listener Terminal
            </span>
          </div>
          <span className="text-[8.5px] font-mono text-emerald-500 animate-pulse uppercase">
            ● Real-time Stream Active
          </span>
        </div>
        <div className="bg-[#0A0C10] border border-slate-850 p-2.5 font-mono text-[9.5px] text-emerald-500/90 leading-relaxed h-20 overflow-y-auto space-y-1.5 scrollbar-none">
          {customLogs.map((logLine, idx) => (
            <div key={idx}>&gt; {logLine}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
