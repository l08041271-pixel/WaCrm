import React, { useState, useEffect } from "react";
import {
  Share2,
  Bell,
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
  AlertCircle,
  Play,
  CheckCircle2,
  Radio,
  Plus,
  RefreshCw,
  Sliders,
  ExternalLink,
  Copy,
  Check,
  Eye,
  Calendar,
  Layers,
  ArrowUpRight,
  Filter,
  Search,
  Flame,
  UserPlus,
  CheckCheck,
  Smartphone,
  BarChart3,
  Globe,
  Settings,
  Link as LinkIcon,
  HelpCircle
} from "lucide-react";
import { Lead, ChatMessage, SocialPlatform, SocialAccount, SocialInquiry, SocialPost, SocialAnalyticsMetric } from "../types";

interface SocialMediaHubProps {
  onAddMinedLead: (lead: Lead) => void;
  onSwitchToPipeline: (leadId: string) => void;
  onLogActivity: (category: "lead_scan" | "draft" | "followup" | "broadcast", message: string, level: "info" | "success" | "warning") => void;
}

const INITIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: "acc-snap",
    platform: "Snapchat",
    handle: "@riyadh_vip_spa",
    accountName: "Riyadh VIP Home Massage",
    status: "connected",
    followersCount: "48.5K",
    unreadCount: 3,
    lastSynced: "Just now",
    webhookActive: true,
    adAccountId: "snap_ad_99812",
    authType: "Snapchat Marketing API"
  },
  {
    id: "acc-ig",
    platform: "Instagram",
    handle: "@aether.massage.riyadh",
    accountName: "Aether Luxury Spa Riyadh",
    status: "connected",
    followersCount: "32.1K",
    unreadCount: 4,
    lastSynced: "2 mins ago",
    webhookActive: true,
    adAccountId: "act_445201992",
    authType: "Meta Graph API"
  },
  {
    id: "acc-tt",
    platform: "TikTok",
    handle: "@riyadh.massage.men",
    accountName: "Riyadh Men's Wellness & Spa",
    status: "connected",
    followersCount: "89.4K",
    unreadCount: 2,
    lastSynced: "5 mins ago",
    webhookActive: true,
    adAccountId: "tt_adv_7721",
    authType: "TikTok Business API"
  },
  {
    id: "acc-x",
    platform: "X",
    handle: "@RiyadhRelaxSpa",
    accountName: "مساج الرياض الفاخر",
    status: "connected",
    followersCount: "19.8K",
    unreadCount: 1,
    lastSynced: "12 mins ago",
    webhookActive: true,
    authType: "X v2 API"
  },
  {
    id: "acc-gmaps",
    platform: "GoogleMaps",
    handle: "Riyadh Wellness & Home Spa",
    accountName: "Google Business Profile (4.9 ★)",
    status: "connected",
    followersCount: "340 Reviews",
    unreadCount: 2,
    lastSynced: "8 mins ago",
    webhookActive: true,
    authType: "OAuth 2.0"
  },
  {
    id: "acc-fb",
    platform: "Facebook",
    handle: "RiyadhLuxuryMassageMen",
    accountName: "Riyadh Luxury Massage Page",
    status: "connected",
    followersCount: "14.2K",
    unreadCount: 1,
    lastSynced: "15 mins ago",
    webhookActive: true,
    authType: "Meta Graph API"
  }
];

const INITIAL_INQUIRIES: SocialInquiry[] = [
  {
    id: "soc-01",
    platform: "Snapchat",
    type: "lead_ad_form",
    clientName: "Bandar Al-Sudairy",
    handle: "@bandar_sudairy",
    phone: "+966 50 111 2233",
    email: "bandar.s@riyadh-corp.sa",
    text: "أريد حجز مساج منزلي VIP الرياض في حي الملقا اليوم العصر؟ سرير معقم وزيوت لافندر",
    timestamp: "Just Now",
    avatarColor: "bg-yellow-500",
    mined: false,
    sentiment: "urgent",
    adCampaign: "Snapchat Story Ads - Luxury Home Service",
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
    id: "soc-02",
    platform: "Instagram",
    type: "dm",
    clientName: "Sultan Al-Ghamdi",
    handle: "@sultan_gh_sa",
    phone: "+966 54 333 4455",
    text: "كم سعر باقة السويدي 90 دقيقة في فرعكم بالياسمين وهل متوفر حجز بكرة بعد صلاة المغرب؟",
    timestamp: "3 mins ago",
    avatarColor: "bg-pink-500",
    mined: false,
    sentiment: "commercial",
    adCampaign: "Instagram Reels - Swedish Massage Promo",
    rawBant: {
      status: "Warm Opportunity",
      score: 84,
      budget: "Standard branch rate. Budget around 300 - 400 SAR.",
      authority: "Direct buyer looking for relaxing massage slot.",
      need: "Traditional Swedish Massage in Yasmin branch. Seeking pricing clarity.",
      timeline: "Short-term (Wants booking tomorrow evening).",
      summary: "Sultan is asking about pricing and availability for a Swedish session in Al-Yasmin. Highly interested, responds well to direct booking confirmation.",
      nextSteps: [
        "Provide 15% discount pricing (340 SAR instead of 400 SAR)",
        "Share Al-Yasmin spa branch Google Maps location link",
        "Suggest early evening slots for tomorrow"
      ],
      suggestedReply: "يا هلا بك أستاذ سلطان! باقة السويدي 90 دقيقة بـ 340 ريال فقط شاملة الدخول للمرافق. نعم متوفر حجز غداً بعد المغرب، هل تفضل الساعة 7 أم 8 مساءً؟"
    }
  },
  {
    id: "soc-03",
    platform: "TikTok",
    type: "dm",
    clientName: "Khalid Al-Shamrani",
    handle: "@khalid_fit99",
    phone: "+966 55 678 1234",
    text: "عندكم باقات مساج رياضي علاجي للممارسين في الرياض؟ ظهري وأكتافي متصلبة من تمرين الحديد",
    timestamp: "8 mins ago",
    avatarColor: "bg-teal-500",
    mined: false,
    sentiment: "positive",
    adCampaign: "TikTok Fitness & Bodybuilder Targeting",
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
    id: "soc-04",
    platform: "GoogleMaps",
    type: "profile_cta",
    clientName: "Abu Fahad",
    handle: "Google Maps User",
    phone: "+966 53 456 7890",
    text: "هل يتوفر لديكم زيوت طبيعية غير معطرة لأصحاب الحساسية بالأخصائي؟ وبكم حجز الساعتين؟",
    timestamp: "15 mins ago",
    avatarColor: "bg-blue-500",
    mined: false,
    sentiment: "question",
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
    id: "soc-05",
    platform: "X",
    type: "comment",
    clientName: "Faisal Al-Majed",
    handle: "@faisal_majed_riyadh",
    phone: "+966 56 889 0011",
    text: "هل تجون لفندق فور سيزونز برج المملكة بالرياض؟ أريد جلسة استرخاء بعد اجتماع عمل طويل",
    timestamp: "22 mins ago",
    avatarColor: "bg-slate-400",
    mined: false,
    sentiment: "urgent",
    adCampaign: "X Promoted Trend #مساج_الرياض",
    rawBant: {
      status: "Qualified",
      score: 92,
      budget: "5-Star Hotel VIP rate. 500+ SAR readiness.",
      authority: "Executive traveler staying at Kingdom Tower.",
      need: "In-hotel luxury room service massage with immediate setup.",
      timeline: "Tonight (Immediate post-meeting relief).",
      summary: "Faisal is staying at Four Seasons Kingdom Centre and needs immediate on-site luxury massage room service.",
      nextSteps: [
        "Confirm hotel access protocol compliance",
        "Assign senior VIP therapist with portable sanitized bed",
        "Confirm 90-minute aromatherapy package"
      ],
      suggestedReply: "يا هلا أستاذ فيصل! نعم نخدم جميع فنادق وأبراج الرياض ومنها فندق فور سيزونز. يصلك الأخصائي بكامل التجهيزات الفاخرة لغرفتك. هل نعتمد الحجز الساعة 9:30؟"
    }
  },
  {
    id: "soc-06",
    platform: "Facebook",
    type: "lead_ad_form",
    clientName: "Tariq Al-Zahrani",
    handle: "Tariq Zahrani",
    phone: "+966 54 990 1122",
    email: "tariq.z@saudi-energy.sa",
    text: "طلب عرض باقة المساج المنزلي للشهر (4 جلسات مساج عميق + مساج أرجل)",
    timestamp: "35 mins ago",
    avatarColor: "bg-blue-600",
    mined: false,
    sentiment: "commercial",
    adCampaign: "Meta Lead Gen - Monthly Wellness Subscription",
    rawBant: {
      status: "Qualified",
      score: 90,
      budget: "Monthly package budget: 1,400 - 1,800 SAR.",
      authority: "Direct subscriber wanting recurrent weekly sessions.",
      need: "Regular physical maintenance & stress relief.",
      timeline: "Starting this weekend.",
      summary: "Tariq is applying for a monthly VIP membership package (4 sessions). High lifetime customer value.",
      nextSteps: [
        "Send VIP Monthly Subscription pricing table",
        "Assign dedicated recurring therapist",
        "Schedule first session for this Saturday"
      ],
      suggestedReply: "أهلاً بك أستاذ طارق! باقة الاشتراك الشهري (4 جلسات) توفر لك خصم 30% مع أخصائي مخصص ومواعيد مرنة. هل نرسل لك تفاصيل الباقة والجدول عبر الواتساب؟"
    }
  }
];

const INITIAL_POSTS: SocialPost[] = [
  {
    id: "post-01",
    platforms: ["Instagram", "Snapchat"],
    title: "Weekend Relaxation VIP Home Service",
    content: "✨ دلل نفسك بتجربة مساج ملكية لا تُنسى في راحة منزلك بالرياض 🇸🇦💆‍♂️ أخصائيون معتمدون، أسرّة معقمة، وزيوت طبيعية فاخرة. احجز جلستك الآن واستمتع بخصم 20% لفترة محدودة!",
    hashtags: ["#مساج_الرياض", "#مساج_منزلي_الرياض", "#مساج_رجال_الرياض", "#فخامة_الرياض"],
    mediaType: "image",
    status: "published",
    publishedTime: "Today at 10:00 AM",
    targetCity: "Riyadh",
    impressions: 14250,
    clicks: 840,
    leadsGenerated: 19
  },
  {
    id: "post-02",
    platforms: ["TikTok"],
    title: "Sports Deep Tissue for Riyadh Athletes",
    content: "🏋️‍♂️ تعاني من الشد العضلي بعد تمارين الجيم القاسية؟ جلسات المساج الرياضي والعميق تفكك العضلات وترجعلك حيويتك ونشاطك. اطلب الأخصائي الحين!",
    hashtags: ["#رياضة_الرياض", "#حديد_الرياض", "#مساج_رياضي", "#ريكفري"],
    mediaType: "video",
    status: "published",
    publishedTime: "Yesterday",
    targetCity: "Riyadh & Diriyah",
    impressions: 48900,
    clicks: 2150,
    leadsGenerated: 42
  },
  {
    id: "post-03",
    platforms: ["X", "Snapchat"],
    title: "Executive Business District Relief Campaign",
    content: "💼 بعد يوم عمل طويل في مركز الملك عبدالله المالي (KAFD) أو العليا.. مساج استرخائي هادئ يعيد توازنك الذهني والجسدي. متواجدون لخدمتك طوال أيام الأسبوع.",
    hashtags: ["#KAFD", "#العليا_الرياض", "#مساج_فندقي_الرياض"],
    mediaType: "story",
    status: "scheduled",
    scheduledTime: "Tomorrow at 4:30 PM",
    targetCity: "Riyadh (North & Financial District)",
    impressions: 0,
    clicks: 0,
    leadsGenerated: 0
  }
];

const ANALYTICS_METRICS: SocialAnalyticsMetric[] = [
  {
    platform: "Snapchat",
    spendSAR: 2400,
    impressions: 185000,
    clicks: 4620,
    leadsMined: 94,
    cplSAR: 25.5,
    conversionsToWhatsApp: 78,
    revenueSAR: 35100
  },
  {
    platform: "Instagram",
    spendSAR: 1900,
    impressions: 142000,
    clicks: 3890,
    leadsMined: 72,
    cplSAR: 26.3,
    conversionsToWhatsApp: 61,
    revenueSAR: 27450
  },
  {
    platform: "TikTok",
    spendSAR: 2100,
    impressions: 290000,
    clicks: 7400,
    leadsMined: 118,
    cplSAR: 17.8,
    conversionsToWhatsApp: 95,
    revenueSAR: 42750
  },
  {
    platform: "GoogleMaps",
    spendSAR: 450,
    impressions: 48000,
    clicks: 1920,
    leadsMined: 45,
    cplSAR: 10.0,
    conversionsToWhatsApp: 42,
    revenueSAR: 18900
  },
  {
    platform: "X",
    spendSAR: 850,
    impressions: 62000,
    clicks: 1450,
    leadsMined: 28,
    cplSAR: 30.3,
    conversionsToWhatsApp: 22,
    revenueSAR: 9900
  },
  {
    platform: "Facebook",
    spendSAR: 600,
    impressions: 38000,
    clicks: 980,
    leadsMined: 21,
    cplSAR: 28.5,
    conversionsToWhatsApp: 17,
    revenueSAR: 7650
  }
];

export default function SocialMediaHub({
  onAddMinedLead,
  onSwitchToPipeline,
  onLogActivity
}: SocialMediaHubProps) {
  // Navigation inside Social Hub
  const [hubTab, setHubTab] = useState<"inbox" | "publisher" | "accounts" | "analytics" | "webhooks">("inbox");
  
  // State
  const [accounts, setAccounts] = useState<SocialAccount[]>(() => {
    const saved = localStorage.getItem("aether_social_accounts");
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [inquiries, setInquiries] = useState<SocialInquiry[]>(() => {
    const saved = localStorage.getItem("aether_social_inquiries");
    return saved ? JSON.parse(saved) : INITIAL_INQUIRIES;
  });

  const [posts, setPosts] = useState<SocialPost[]>(() => {
    const saved = localStorage.getItem("aether_social_posts");
    return saved ? JSON.parse(saved) : INITIAL_POSTS;
  });

  const [selectedPlatform, setSelectedPlatform] = useState<"All" | SocialPlatform>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInquiryId, setSelectedInquiryId] = useState<string>("soc-01");
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quickReplyDraft, setQuickReplyDraft] = useState<Record<string, string>>({});
  const [isGeneratingReply, setIsGeneratingReply] = useState<string | null>(null);

  // Publisher State
  const [postTheme, setPostTheme] = useState("VIP Luxury Home Massage");
  const [postOffer, setPostOffer] = useState("20% off First Booking + Free Lavender Essential Oil Upgrade");
  const [postAudience, setPostAudience] = useState("Executives, Athletes & Hotel Guests in Riyadh");
  const [postPlatforms, setPostPlatforms] = useState<SocialPlatform[]>(["Instagram", "Snapchat"]);
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [generatedPostData, setGeneratedPostData] = useState<{
    title: string;
    caption: string;
    hashtags: string[];
    ctaText: string;
    suggestedVisual: string;
  } | null>(null);

  // New Account Modal
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newAccPlatform, setNewAccPlatform] = useState<SocialPlatform>("Snapchat");
  const [newAccHandle, setNewAccHandle] = useState("");
  const [newAccName, setNewAccName] = useState("");

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("aether_social_accounts", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem("aether_social_inquiries", JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    localStorage.setItem("aether_social_posts", JSON.stringify(posts));
  }, [posts]);

  // Sync / Refresh Simulation
  const handleRefreshAllChannels = () => {
    setIsSyncing(true);
    onLogActivity("lead_scan", "Syncing social channels (Snapchat, Instagram, TikTok, X, Google Maps)...", "info");

    setTimeout(() => {
      // Simulate timestamp update
      setAccounts((prev) =>
        prev.map((acc) => ({
          ...acc,
          lastSynced: "Just now",
          status: "connected"
        }))
      );
      setIsSyncing(false);
      onLogActivity("lead_scan", "Omnichannel Social Media feed synchronized successfully. 6 channels active.", "success");
    }, 800);
  };

  // Convert Social Inquiry to CRM Lead and switch to Chat
  const handleMineAndOpenLead = (inquiry: SocialInquiry) => {
    const formattedLead: Lead = {
      id: `lead-mined-${Date.now()}`,
      name: inquiry.clientName,
      phone: inquiry.phone,
      email: inquiry.email || `${inquiry.handle.replace(/[@]/g, "")}@social.lead`,
      company: `${inquiry.platform} Inquirer (${inquiry.handle})`,
      industry: "Hospitality & Wellness",
      productOfInterest: inquiry.rawBant.need.includes("Deep Tissue") ? "Deep Tissue Sports Massage" : "VIP Home Service Massage (90 min)",
      status: "New",
      engagementScore: inquiry.rawBant.score,
      optIn: true,
      lastContacted: new Date().toISOString(),
      notes: `[Sourced from ${inquiry.platform} ${inquiry.type.toUpperCase()}]\nAd Campaign: ${inquiry.adCampaign || "Organic Profile"}\nClient Message: "${inquiry.text}"\n\nAI BANT Summary: ${inquiry.rawBant.summary}`,
      chatHistory: [
        {
          id: `msg-soc-${Date.now()}-1`,
          sender: "lead",
          text: inquiry.text,
          timestamp: new Date().toISOString(),
          status: "read"
        },
        {
          id: `msg-soc-${Date.now()}-2`,
          sender: "agent",
          text: quickReplyDraft[inquiry.id] || inquiry.rawBant.suggestedReply,
          timestamp: new Date().toISOString(),
          status: "delivered"
        }
      ],
      pendingFollowUp: true,
      followUpReason: `Lead arrived via ${inquiry.platform} inquiring: "${inquiry.text.slice(0, 45)}..."`,
      suggestedFollowUpMsg: quickReplyDraft[inquiry.id] || inquiry.rawBant.suggestedReply,
      qualification: {
        status: inquiry.rawBant.status,
        score: inquiry.rawBant.score,
        budget: inquiry.rawBant.budget,
        authority: inquiry.rawBant.authority,
        need: inquiry.rawBant.need,
        timeline: inquiry.rawBant.timeline,
        summary: inquiry.rawBant.summary,
        nextSteps: inquiry.rawBant.nextSteps,
        lastAudited: new Date().toISOString()
      }
    };

    // Mark as mined
    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiry.id ? { ...item, mined: true } : item))
    );

    onAddMinedLead(formattedLead);
    onLogActivity("lead_scan", `Social inquiry from ${inquiry.clientName} (${inquiry.platform}) synced to WhatsApp CRM Pipeline.`, "success");
    onSwitchToPipeline(formattedLead.id);
  };

  // Generate AI Social Reply
  const handleGenerateReply = async (inquiry: SocialInquiry) => {
    setIsGeneratingReply(inquiry.id);
    try {
      const response = await fetch("/api/generate-social-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: inquiry.platform,
          inquiryText: inquiry.text,
          clientName: inquiry.clientName
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      if (data.reply) {
        setQuickReplyDraft((prev) => ({ ...prev, [inquiry.id]: data.reply }));
      }
    } catch (e) {
      console.warn("AI reply error, fallback active:", e);
      setQuickReplyDraft((prev) => ({ ...prev, [inquiry.id]: inquiry.rawBant.suggestedReply }));
    } finally {
      setIsGeneratingReply(null);
    }
  };

  // Trigger Live Webhook Simulation
  const handleSimulateIncomingWebhook = () => {
    const platforms: SocialPlatform[] = ["Snapchat", "Instagram", "TikTok", "X", "Facebook"];
    const randomPlat = platforms[Math.floor(Math.random() * platforms.length)];
    const names = ["Nawaf Al-Subaie", "Abdullah Al-Qahtani", "Turki Al-Hathloul", "Saad Al-Dossary", "Meshal Al-Otaibi"];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomPhone = `+966 5${Math.floor(10000000 + Math.random() * 89999999)}`;
    
    const newInquiry: SocialInquiry = {
      id: `soc-live-${Date.now()}`,
      platform: randomPlat,
      type: "lead_ad_form",
      clientName: randomName,
      handle: `@${randomName.toLowerCase().replace(/\s+/g, "_")}`,
      phone: randomPhone,
      text: `سلام عليكم، شفت إعلانكم على ${randomPlat} وأريد حجز مساج منزلي الليلة في شمال الرياض. هل فيه أخصائي متاح؟`,
      timestamp: "Just Now",
      avatarColor: randomPlat === "Snapchat" ? "bg-yellow-500" : randomPlat === "Instagram" ? "bg-pink-500" : "bg-teal-500",
      mined: false,
      sentiment: "urgent",
      adCampaign: `${randomPlat} Live Lead Gen Campaign`,
      rawBant: {
        status: "Qualified",
        score: 94,
        budget: "VIP Home rate (450 SAR ready).",
        authority: "Direct client in North Riyadh.",
        need: "Urgent home massage appointment tonight.",
        timeline: "Tonight within 2 hours.",
        summary: `Instant webhook lead captured from ${randomPlat} sponsored ad with high urgency intent.`,
        nextSteps: [
          "Confirm luxury therapist slot tonight",
          "Send WhatsApp booking link with Riyadh GPS pin request",
          "Send aroma oil menu"
        ],
        suggestedReply: `يا هلا أستاذ ${randomName}! نعم الأخصائيين متاحين للخدمة المنزلية الليلة في شمال الرياض. هل نعتمد لك الحجز ونرسل لك الموقع؟`
      }
    };

    setInquiries((prev) => [newInquiry, ...prev]);
    setSelectedInquiryId(newInquiry.id);
    onLogActivity("lead_scan", `🚨 LIVE WEBHOOK: New high-intent lead '${randomName}' captured from ${randomPlat} Ads API!`, "success");
  };

  // Generate Social Post via Gemini
  const handleGenerateSocialPost = async () => {
    setIsGeneratingPost(true);
    try {
      const response = await fetch("/api/generate-social-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: postPlatforms.join(", "),
          theme: postTheme,
          offer: postOffer,
          audience: postAudience,
          language: "Arabic & English"
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      setGeneratedPostData(data);
    } catch (e) {
      console.warn("AI post generation error, using fallback:", e);
      setGeneratedPostData({
        title: `✨ تجربة الاسترخاء الفاخرة للرجال في الرياض`,
        caption: `جدد طاقتك وتخلص من إجهاد العمل مع جلسات المساج السويدي والمساج العميق (Deep Tissue) الفاخرة للرجال في الرياض 🇸🇦💆‍♂️\n\nخدمة منزلية VIP مع أخصائيين معتمدين وأسرّة مساج معقمة وزيوت طبيعية 100%.\n\n🎁 ${postOffer}\n\n📲 تواصل معنا مباشرة عبر الواتساب لتأكيد موعدك الليلة.`,
        hashtags: ["#مساج_الرياض", "#مساج_منزلي_الرياض", "#مساج_رجال_الرياض", "#استرخاء_الرياض", "#RiyadhMassage"],
        ctaText: "احجز جلستك الآن عبر الواتساب 💬",
        suggestedVisual: "Luxury massage setup with candlelight, dark towels, and essential oils in a modern Riyadh penthouse."
      });
    } finally {
      setIsGeneratingPost(false);
    }
  };

  const handlePublishPost = () => {
    if (!generatedPostData) return;
    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      platforms: postPlatforms,
      title: generatedPostData.title,
      content: generatedPostData.caption,
      hashtags: generatedPostData.hashtags,
      mediaType: "image",
      status: "published",
      publishedTime: "Just Now",
      targetCity: "Riyadh & KAFD",
      impressions: 120,
      clicks: 8,
      leadsGenerated: 1
    };

    setPosts((prev) => [newPost, ...prev]);
    onLogActivity("broadcast", `Social campaign post published across ${postPlatforms.join(", ")}!`, "success");
    setGeneratedPostData(null);
  };

  // Add Account
  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccHandle) return;
    const newAccount: SocialAccount = {
      id: `acc-${Date.now()}`,
      platform: newAccPlatform,
      handle: newAccHandle.startsWith("@") ? newAccHandle : `@${newAccHandle}`,
      accountName: newAccName || `${newAccPlatform} Account`,
      status: "connected",
      followersCount: "1.2K",
      unreadCount: 0,
      lastSynced: "Just now",
      webhookActive: true,
      authType: newAccPlatform === "Snapchat" ? "Snapchat Marketing API" : newAccPlatform === "Instagram" || newAccPlatform === "Facebook" ? "Meta Graph API" : "OAuth 2.0"
    };

    setAccounts((prev) => [...prev, newAccount]);
    setShowAddAccountModal(false);
    setNewAccHandle("");
    setNewAccName("");
    onLogActivity("lead_scan", `Connected new social account: ${newAccount.handle} (${newAccPlatform})`, "success");
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesPlatform = selectedPlatform === "All" || inq.platform === selectedPlatform;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      inq.clientName.toLowerCase().includes(q) ||
      inq.phone.toLowerCase().includes(q) ||
      inq.text.toLowerCase().includes(q) ||
      inq.handle.toLowerCase().includes(q);
    return matchesPlatform && matchesSearch;
  });

  const selectedInquiry = inquiries.find((i) => i.id === selectedInquiryId) || filteredInquiries[0];

  const totalUnreadSocial = accounts.reduce((acc, a) => acc + a.unreadCount, 0);
  const totalLeadsMined = inquiries.filter((i) => i.mined).length;
  const totalSocialRevenue = ANALYTICS_METRICS.reduce((acc, m) => acc + m.revenueSAR, 0);

  const getPlatformBadge = (plat: SocialPlatform) => {
    switch (plat) {
      case "Snapchat":
        return { bg: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30", name: "Snapchat" };
      case "Instagram":
        return { bg: "bg-pink-500/10 text-pink-400 border-pink-500/30", name: "Instagram" };
      case "TikTok":
        return { bg: "bg-teal-500/10 text-teal-400 border-teal-500/30", name: "TikTok" };
      case "X":
        return { bg: "bg-slate-500/10 text-slate-300 border-slate-500/30", name: "X (Twitter)" };
      case "GoogleMaps":
        return { bg: "bg-blue-500/10 text-blue-400 border-blue-500/30", name: "Google Maps" };
      case "Facebook":
        return { bg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30", name: "Facebook Ads" };
      default:
        return { bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", name: plat };
    }
  };

  return (
    <div className="space-y-5 text-left">
      {/* Top Banner: Omnichannel Hub Header & Live Metrics */}
      <div className="bg-[#0D1117] border border-slate-800 p-4 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Share2 className="h-4 w-4 text-amber-400" />
              Omnichannel Social Media Integration Hub
            </h2>
            <span className="bg-amber-400/10 border border-amber-400/30 text-amber-400 text-[9px] font-mono font-bold px-2 py-0.5 uppercase">
              Riyadh Ad Campaigns & Live Streams
            </span>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Real-time multi-platform lead mining, sponsored ad webhooks, AI BANT qualification, and direct WhatsApp sync.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSimulateIncomingWebhook}
            className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase px-3 py-1.5 flex items-center gap-1.5 transition shadow-lg shadow-amber-500/10"
            title="Simulate a real-time incoming Meta / Snapchat / TikTok Ad lead"
          >
            <Zap className="h-3.5 w-3.5 fill-black" /> Test Live Ad Lead Webhook
          </button>

          <button
            type="button"
            onClick={handleRefreshAllChannels}
            disabled={isSyncing}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono uppercase px-3 py-1.5 flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-amber-400" : ""}`} />
            Sync Channels
          </button>
        </div>
      </div>

      {/* Connected Accounts Live Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {accounts.map((acc) => {
          const badge = getPlatformBadge(acc.platform);
          return (
            <div
              key={acc.id}
              className="bg-[#0A0C10] border border-slate-800/90 p-2.5 rounded-sm hover:border-slate-700 transition space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 border ${badge.bg}`}>
                  {acc.platform}
                </span>
                <span className="flex items-center gap-1 text-[8px] font-mono text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{acc.handle}</p>
                <p className="text-[9px] font-mono text-slate-500 truncate">{acc.followersCount}</p>
              </div>
              <div className="pt-1 border-t border-slate-850 flex items-center justify-between text-[8px] font-mono text-slate-400">
                <span>Unread: <strong className="text-amber-400">{acc.unreadCount}</strong></span>
                <span className="text-slate-500">{acc.lastSynced}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-800 overflow-x-auto gap-2">
        <button
          type="button"
          onClick={() => setHubTab("inbox")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            hubTab === "inbox"
              ? "border-amber-400 text-amber-400 bg-amber-400/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          Live Inquiries & Lead Stream
          <span className="bg-amber-500/20 text-amber-300 text-[9px] px-1.5 py-0.2 rounded-full border border-amber-500/30">
            {inquiries.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setHubTab("publisher")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            hubTab === "publisher"
              ? "border-amber-400 text-amber-400 bg-amber-400/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI Post & Campaign Studio
        </button>

        <button
          type="button"
          onClick={() => setHubTab("analytics")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            hubTab === "analytics"
              ? "border-amber-400 text-amber-400 bg-amber-400/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Multi-Channel ROI Analytics
        </button>

        <button
          type="button"
          onClick={() => setHubTab("accounts")}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-2 transition whitespace-nowrap ${
            hubTab === "accounts"
              ? "border-amber-400 text-amber-400 bg-amber-400/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          API Accounts & Webhooks
        </button>
      </div>

      {/* TAB 1: Unified Social Inbox & Lead Miner Stream */}
      {hubTab === "inbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Side: Filter & Inquiries Feed */}
          <div className="lg:col-span-6 space-y-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(["All", "Snapchat", "Instagram", "TikTok", "X", "GoogleMaps", "Facebook"] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setSelectedPlatform(plat)}
                  className={`text-[10px] font-mono px-2.5 py-1 uppercase font-bold border transition whitespace-nowrap ${
                    selectedPlatform === plat
                      ? "bg-amber-400/10 border-amber-400/60 text-amber-300"
                      : "bg-[#0D1117] border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search social inquiries by client, handle, phone, message..."
                className="w-full bg-[#0D1117] border border-slate-800 text-xs font-mono text-white pl-9 pr-3 py-2 outline-none focus:border-amber-400/50"
              />
            </div>

            {/* Inquiries Cards List */}
            <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {filteredInquiries.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono text-xs bg-[#0D1117] border border-slate-800">
                  <MessageSquare className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                  <p>No social inquiries matching current filter</p>
                </div>
              ) : (
                filteredInquiries.map((inq) => {
                  const badge = getPlatformBadge(inq.platform);
                  const isSelected = selectedInquiry?.id === inq.id;
                  return (
                    <div
                      key={inq.id}
                      onClick={() => setSelectedInquiryId(inq.id)}
                      className={`p-3 border rounded-sm cursor-pointer transition relative text-left ${
                        isSelected
                          ? "bg-[#111722] border-amber-400/60 ring-1 ring-amber-400/20"
                          : inq.mined
                          ? "bg-[#0A0C10] border-slate-850 opacity-80"
                          : "bg-[#0D1117] border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className={`h-8 w-8 rounded-full ${inq.avatarColor} text-black font-bold font-mono text-xs flex items-center justify-center shrink-0`}>
                            {inq.clientName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-bold text-white">{inq.clientName}</h4>
                              <span className="text-[9px] font-mono text-slate-400">{inq.handle}</span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.2 border ${badge.bg}`}>
                                {inq.platform} • {inq.type.replace(/_/g, " ").toUpperCase()}
                              </span>
                              <span className="text-[8.5px] font-mono text-slate-500">{inq.timestamp}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status / Score Tag */}
                        <div className="text-right">
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 uppercase border ${
                              inq.rawBant.status === "Qualified"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            }`}
                          >
                            Score: {inq.rawBant.score}
                          </span>
                          {inq.mined && (
                            <span className="block text-[8px] font-mono text-emerald-400 mt-0.5">
                              ✓ Synced to CRM
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Client Arabic Inquiry Message snippet */}
                      <p className="text-xs font-sans text-slate-200 mt-2 bg-[#080A0E] p-2 border border-slate-850 rounded-sm line-clamp-2" dir="rtl">
                        {inq.text}
                      </p>

                      {inq.adCampaign && (
                        <p className="text-[9px] font-mono text-slate-500 mt-1.5 flex items-center gap-1">
                          <Target className="h-2.5 w-2.5 text-amber-400" />
                          Ad: {inq.adCampaign}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Side: Selected Inquiry Deep Intelligence & Actions */}
          <div className="lg:col-span-6 bg-[#0D1117] border border-slate-800 p-4 rounded-sm space-y-4">
            {selectedInquiry ? (
              <>
                {/* Header Profile */}
                <div className="border-b border-slate-800 pb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white font-sans">{selectedInquiry.clientName}</h3>
                      <span className="text-[10px] font-mono text-slate-400">{selectedInquiry.handle}</span>
                      <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 border ${getPlatformBadge(selectedInquiry.platform).bg}`}>
                        {selectedInquiry.platform}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Phone: <strong className="text-emerald-400">{selectedInquiry.phone}</strong> • Channel: {selectedInquiry.type.toUpperCase()}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block">Intent Score</span>
                    <span className="text-lg font-mono font-bold text-amber-400">{selectedInquiry.rawBant.score} / 100</span>
                  </div>
                </div>

                {/* Original Social Message Box */}
                <div className="bg-[#080A0E] border border-slate-800 p-3 rounded-sm space-y-1 text-left">
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                    <span>Direct Inbound Message</span>
                    <span className="text-amber-400">{selectedInquiry.timestamp}</span>
                  </div>
                  <p className="text-sm font-sans text-white pt-1 leading-relaxed" dir="rtl">
                    {selectedInquiry.text}
                  </p>
                </div>

                {/* AI BANT Qualification Breakdown */}
                <div className="bg-[#0A0C10] border border-slate-800/80 p-3 rounded-sm space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-[10px] font-mono font-bold text-amber-400 uppercase flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" />
                      Gemini BANT Intelligence Audit
                    </span>
                    <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 font-bold">
                      {selectedInquiry.rawBant.status}
                    </span>
                  </div>

                  <p className="text-xs font-mono text-slate-300 leading-relaxed">
                    {selectedInquiry.rawBant.summary}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[9.5px] font-mono">
                    <div className="bg-[#0D1117] p-2 border border-slate-800">
                      <span className="text-slate-500 block uppercase">Budget Status:</span>
                      <span className="text-slate-200">{selectedInquiry.rawBant.budget}</span>
                    </div>
                    <div className="bg-[#0D1117] p-2 border border-slate-800">
                      <span className="text-slate-500 block uppercase">Timeline:</span>
                      <span className="text-amber-300 font-bold">{selectedInquiry.rawBant.timeline}</span>
                    </div>
                  </div>

                  {/* Action Steps */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Recommended Next Steps:</span>
                    <ul className="space-y-1">
                      {selectedInquiry.rawBant.nextSteps.map((step, idx) => (
                        <li key={idx} className="text-[9.5px] font-mono text-slate-300 flex items-start gap-1.5">
                          <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Instant Response Drafter */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      Instant WhatsApp / In-Platform Reply
                    </span>
                    <button
                      type="button"
                      onClick={() => handleGenerateReply(selectedInquiry)}
                      disabled={isGeneratingReply === selectedInquiry.id}
                      className="text-[9px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 uppercase"
                    >
                      <Sparkles className={`h-3 w-3 ${isGeneratingReply === selectedInquiry.id ? "animate-spin" : ""}`} />
                      {isGeneratingReply === selectedInquiry.id ? "Drafting..." : "Re-Draft with AI"}
                    </button>
                  </div>

                  <div className="bg-[#080A0E] border border-slate-800 p-2.5 rounded-sm" dir="rtl">
                    <p className="text-xs font-sans text-emerald-300 leading-relaxed">
                      {quickReplyDraft[selectedInquiry.id] || selectedInquiry.rawBant.suggestedReply}
                    </p>
                  </div>
                </div>

                {/* Primary Sync & Messaging Actions */}
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMineAndOpenLead(selectedInquiry)}
                    className="w-full sm:flex-1 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold uppercase py-2.5 px-3 flex items-center justify-center gap-1.5 transition shadow-lg shadow-emerald-500/10"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {selectedInquiry.mined ? "Re-Sync & Open in CRM Chat" : "Sync Lead & Open WhatsApp"}
                  </button>

                  <a
                    href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      quickReplyDraft[selectedInquiry.id] || selectedInquiry.rawBant.suggestedReply
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto bg-[#111B21] border border-slate-700 hover:border-emerald-500/50 text-slate-200 text-xs font-mono font-bold uppercase py-2.5 px-3 flex items-center justify-center gap-1.5 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                    Direct WA Web
                  </a>
                </div>
              </>
            ) : (
              <div className="py-20 text-center text-slate-500 font-mono text-xs">
                Select an inquiry from the stream to view deep analysis.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AI Social Campaign & Post Publisher */}
      {hubTab === "publisher" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Creator Form */}
          <div className="lg:col-span-6 bg-[#0D1117] border border-slate-800 p-4 rounded-sm space-y-4">
            <div className="border-b border-slate-800 pb-2.5">
              <h3 className="text-xs font-mono font-bold uppercase text-amber-400 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                AI Social Post & Ad Copy Generator
              </h3>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                Generate high-converting bilingual Riyadh massage ad campaigns tailored for Snapchat, Instagram, TikTok & X.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Target Platforms:</label>
                <div className="flex flex-wrap gap-1.5">
                  {(["Instagram", "Snapchat", "TikTok", "X", "Facebook"] as const).map((plat) => {
                    const isChecked = postPlatforms.includes(plat);
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => {
                          setPostPlatforms((prev) =>
                            isChecked ? prev.filter((p) => p !== plat) : [...prev, plat]
                          );
                        }}
                        className={`text-[10px] font-mono px-2.5 py-1 font-bold border transition ${
                          isChecked
                            ? "bg-amber-400/20 text-amber-300 border-amber-400/60"
                            : "bg-[#0A0C10] text-slate-500 border-slate-800 hover:text-slate-300"
                        }`}
                      >
                        {isChecked ? "✓ " : "+ "} {plat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Service Theme:</label>
                <select
                  value={postTheme}
                  onChange={(e) => setPostTheme(e.target.value)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs font-mono text-white p-2 outline-none focus:border-amber-400/50"
                >
                  <option value="VIP Luxury Home Massage">VIP Luxury Home Massage (Riyadh Penthouse & Residence)</option>
                  <option value="Sports & Deep Tissue Recovery">Sports & Deep Tissue Recovery (Athletes & Gym Bodybuilders)</option>
                  <option value="Swedish & Aromatherapy Relaxation">Swedish & Aromatherapy Relaxation (Executives & KAFD)</option>
                  <option value="4-Hands Royal Massage Combo">4-Hands Royal Massage Combo (Ultimate Luxury Experience)</option>
                  <option value="Weekend Special Package">Weekend Special Package (Discount Promo)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Special Offer / Hook:</label>
                <input
                  type="text"
                  value={postOffer}
                  onChange={(e) => setPostOffer(e.target.value)}
                  placeholder="e.g. 20% off first home booking + organic lavender oil"
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs font-mono text-white p-2 outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1 uppercase">Target Audience:</label>
                <input
                  type="text"
                  value={postAudience}
                  onChange={(e) => setPostAudience(e.target.value)}
                  placeholder="e.g. Executives, Athletes & Hotel Guests in Riyadh"
                  className="w-full bg-[#0A0C10] border border-slate-800 text-xs font-mono text-white p-2 outline-none focus:border-amber-400/50"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerateSocialPost}
                disabled={isGeneratingPost}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase py-2.5 flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/10"
              >
                <Sparkles className={`h-4 w-4 ${isGeneratingPost ? "animate-spin" : ""}`} />
                {isGeneratingPost ? "Generating with Gemini..." : "Generate AI Campaign Copy"}
              </button>
            </div>
          </div>

          {/* Generated Preview & Published Feed */}
          <div className="lg:col-span-6 space-y-4">
            {generatedPostData ? (
              <div className="bg-[#0D1117] border border-amber-400/40 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    AI Campaign Draft Ready
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">Target: Riyadh</span>
                </div>

                <div className="bg-[#080A0E] border border-slate-800 p-3 rounded-sm space-y-2 text-left" dir="rtl">
                  <h4 className="text-sm font-bold text-white">{generatedPostData.title}</h4>
                  <p className="text-xs font-sans text-slate-200 whitespace-pre-line leading-relaxed">
                    {generatedPostData.caption}
                  </p>
                  <p className="text-xs font-mono text-amber-300 pt-1" dir="ltr">
                    {generatedPostData.hashtags.join(" ")}
                  </p>
                </div>

                <div className="bg-[#0A0C10] p-2.5 border border-slate-850 text-[9.5px] font-mono text-slate-400">
                  <span className="text-slate-500 block uppercase">Suggested Visual Asset Direction:</span>
                  <span className="text-slate-300">{generatedPostData.suggestedVisual}</span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handlePublishPost}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold uppercase py-2 flex items-center justify-center gap-1.5 transition"
                  >
                    <Send className="h-3.5 w-3.5" /> Publish to {postPlatforms.join(", ")}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(`${generatedPostData.caption}\n\n${generatedPostData.hashtags.join(" ")}`);
                      setCopiedId("draft");
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono uppercase px-3 py-2 flex items-center gap-1 transition"
                  >
                    {copiedId === "draft" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    Copy Text
                  </button>
                </div>
              </div>
            ) : null}

            {/* Published Posts Feed */}
            <div className="bg-[#0D1117] border border-slate-800 p-4 rounded-sm space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-400" />
                Active Social Campaign Posts ({posts.length})
              </h3>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {posts.map((p) => (
                  <div key={p.id} className="bg-[#0A0C10] border border-slate-850 p-3 rounded-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {p.platforms.map((plat) => (
                          <span key={plat} className={`text-[8px] font-mono font-bold px-1.5 py-0.2 border ${getPlatformBadge(plat).bg}`}>
                            {plat}
                          </span>
                        ))}
                      </div>
                      <span className="text-[8.5px] font-mono text-slate-500">{p.publishedTime || p.scheduledTime}</span>
                    </div>

                    <p className="text-xs font-sans text-slate-200 line-clamp-2" dir="rtl">
                      {p.content}
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-850 text-[9px] font-mono text-slate-400">
                      <div>Impressions: <strong className="text-white">{p.impressions.toLocaleString()}</strong></div>
                      <div>Clicks: <strong className="text-amber-400">{p.clicks.toLocaleString()}</strong></div>
                      <div>Leads: <strong className="text-emerald-400">{p.leadsGenerated}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Multi-Channel ROI Analytics */}
      {hubTab === "analytics" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#0D1117] border border-slate-800 p-3.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Ad Spend (MTD)</span>
              <span className="text-xl font-mono font-bold text-white mt-1 block">8,300 SAR</span>
              <span className="text-[9px] font-mono text-emerald-400 mt-1 block">Across 6 Connected Channels</span>
            </div>

            <div className="bg-[#0D1117] border border-slate-800 p-3.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Leads Mined</span>
              <span className="text-xl font-mono font-bold text-amber-400 mt-1 block">378 Leads</span>
              <span className="text-[9px] font-mono text-slate-400 mt-1 block">Avg CPL: 21.9 SAR</span>
            </div>

            <div className="bg-[#0D1117] border border-slate-800 p-3.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">WhatsApp Direct Bookings</span>
              <span className="text-xl font-mono font-bold text-emerald-400 mt-1 block">315 Clients</span>
              <span className="text-[9px] font-mono text-emerald-400 mt-1 block">83.3% Conversion Rate</span>
            </div>

            <div className="bg-[#0D1117] border border-slate-800 p-3.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Attributed Revenue</span>
              <span className="text-xl font-mono font-bold text-white mt-1 block">{totalSocialRevenue.toLocaleString()} SAR</span>
              <span className="text-[9px] font-mono text-amber-400 mt-1 block">17.1x ROAS (Return on Ad Spend)</span>
            </div>
          </div>

          {/* Platform Performance Table */}
          <div className="bg-[#0D1117] border border-slate-800 p-4 rounded-sm space-y-3 overflow-x-auto">
            <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              Channel Performance & Cost Per Lead Breakdown (SAR)
            </h3>

            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                  <th className="pb-2">Platform</th>
                  <th className="pb-2">Ad Spend</th>
                  <th className="pb-2">Impressions</th>
                  <th className="pb-2">Clicks</th>
                  <th className="pb-2">Leads Mined</th>
                  <th className="pb-2">Cost / Lead</th>
                  <th className="pb-2">WA Converted</th>
                  <th className="pb-2">Revenue (SAR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {ANALYTICS_METRICS.map((m) => {
                  const badge = getPlatformBadge(m.platform);
                  return (
                    <tr key={m.platform} className="hover:bg-slate-900/40">
                      <td className="py-2.5">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 border ${badge.bg}`}>
                          {m.platform}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-300">{m.spendSAR.toLocaleString()} SAR</td>
                      <td className="py-2.5 text-slate-400">{m.impressions.toLocaleString()}</td>
                      <td className="py-2.5 text-slate-400">{m.clicks.toLocaleString()}</td>
                      <td className="py-2.5 font-bold text-amber-400">{m.leadsMined}</td>
                      <td className="py-2.5 text-emerald-400 font-bold">{m.cplSAR} SAR</td>
                      <td className="py-2.5 text-slate-200">{m.conversionsToWhatsApp}</td>
                      <td className="py-2.5 text-white font-bold">{m.revenueSAR.toLocaleString()} SAR</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: API Accounts & Webhooks Config */}
      {hubTab === "accounts" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase text-white tracking-wider">
                Connected Social Media API Credentials & Webhook Listeners
              </h3>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                Manage OAuth tokens, Meta Graph API keys, TikTok Webhooks, and Snapchat Marketing API connections.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddAccountModal(true)}
              className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold uppercase px-3 py-1.5 flex items-center gap-1 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Connect New Account
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {accounts.map((acc) => {
              const badge = getPlatformBadge(acc.platform);
              return (
                <div key={acc.id} className="bg-[#0D1117] border border-slate-800 p-4 rounded-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`text-[8.5px] font-mono font-bold px-2 py-0.5 border ${badge.bg}`}>
                        {acc.platform}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1.5">{acc.accountName}</h4>
                      <p className="text-xs font-mono text-slate-400">{acc.handle}</p>
                    </div>

                    <span className="flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Active
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[9.5px] font-mono text-slate-400 pt-2 border-t border-slate-850">
                    <div className="flex justify-between">
                      <span>Auth Method:</span>
                      <span className="text-slate-200">{acc.authType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Webhook Stream:</span>
                      <span className="text-emerald-400 font-bold">● Listening (Port 3000)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Ingest Sync:</span>
                      <span className="text-slate-300">{acc.lastSynced}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-850 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        onLogActivity("lead_scan", `Webhook test ping sent to ${acc.platform} endpoint: 200 OK`, "success");
                      }}
                      className="text-[9px] font-mono text-amber-400 hover:underline uppercase"
                    >
                      Ping Webhook
                    </button>
                    <span className="text-[9px] font-mono text-slate-500">Auto-BANT Active</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Account Modal */}
      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#0D1117] border border-slate-800 p-5 rounded-sm max-w-md w-full space-y-4 text-left">
            <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-amber-400 uppercase">
                Connect New Social Media Account
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAccountModal(false)}
                className="text-slate-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAccount} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Platform:</label>
                <select
                  value={newAccPlatform}
                  onChange={(e) => setNewAccPlatform(e.target.value as SocialPlatform)}
                  className="w-full bg-[#0A0C10] border border-slate-800 text-white p-2 outline-none"
                >
                  <option value="Snapchat">Snapchat (Ads & Profile)</option>
                  <option value="Instagram">Instagram (Meta Graph API)</option>
                  <option value="TikTok">TikTok (Business Account)</option>
                  <option value="X">X / Twitter (v2 API)</option>
                  <option value="GoogleMaps">Google Maps / Business Profile</option>
                  <option value="Facebook">Facebook (Lead Ads)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Account Handle / Username:</label>
                <input
                  type="text"
                  value={newAccHandle}
                  onChange={(e) => setNewAccHandle(e.target.value)}
                  placeholder="@riyadh_spa_account"
                  required
                  className="w-full bg-[#0A0C10] border border-slate-800 text-white p-2 outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Display Name:</label>
                <input
                  type="text"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder="Riyadh VIP Home Wellness"
                  className="w-full bg-[#0A0C10] border border-slate-800 text-white p-2 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAccountModal(false)}
                  className="bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1.5 uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-1.5 uppercase"
                >
                  Authorize & Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
