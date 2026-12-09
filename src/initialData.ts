import { Lead, Campaign, AgentLog, WhatsAppTemplate } from "./types";

export const initialLeads: Lead[] = [
  {
    id: "lead-01",
    name: "Fahad Al-Shammari",
    phone: "+966 50 123 4567",
    email: "fahad.sh@riyadhmail.sa",
    company: "Olaya Business Center",
    industry: "Finance Executive",
    productOfInterest: "Home Service - Full Body Deep Tissue (90 min)",
    status: "Negotiation",
    engagementScore: 88,
    optIn: true,
    lastContacted: "2026-07-19T06:05:00-07:00",
    notes: "Inquired via Snapchat Ad. Seeking a certified home service masseur for deep tissue session in Al-Murooj, Riyadh. Needs booking tonight. Highly interested.",
    chatHistory: [
      {
        id: "msg-01-01",
        sender: "lead",
        text: "مرحباً، هل متوفر خدمة مساج منزلي للرجال في الرياض الليلة؟",
        timestamp: "2026-07-19T05:45:00-07:00",
        status: "read"
      },
      {
        id: "msg-01-02",
        sender: "agent",
        text: "أهلاً بك يا أستاذ فهد! نعم متوفر لدينا أخصائيين محترفين للخدمة المنزلية الفاخرة بالرياض. متى ترغب بالخدمة الليلة؟",
        timestamp: "2026-07-19T05:52:00-07:00",
        status: "read"
      },
      {
        id: "msg-01-03",
        sender: "lead",
        text: "أريد حجز جلسة مساج عميق (Deep Tissue) لمدة 90 دقيقة الساعة 9 مساءً. كم السعر؟",
        timestamp: "2026-07-19T06:05:00-07:00",
        status: "read"
      }
    ],
    pendingFollowUp: true,
    followUpReason: "Confirm pricing of 450 SAR and send location pin confirmation.",
    suggestedFollowUpMsg: "أهلاً أستاذ فهد، سعر جلسة المساج العميق الفاخرة 90 دقيقة هو 450 ريال شاملة الانتقال والزيوت الطبيعية. هل نؤكد الحجز الساعة 9 مساءً ونرسل لك الأخصائي؟",
    qualification: {
      status: "Qualified",
      score: 95,
      budget: "Premium home service fee of 450 SAR confirmed.",
      authority: "Direct customer (Executive in Riyadh booking for himself)",
      need: "Immediate physical relaxation & muscular deep tissue therapy at home.",
      timeline: "Tonight at 9:00 PM (Extremely urgent)",
      summary: "Fahad Al-Shammari is a high-intent executive looking to book a 90-minute premium home service massage for tonight. Ready to close once pricing confirmed.",
      nextSteps: [
        "Confirm luxury therapist availability for 9:00 PM",
        "Send digital booking invoice/receipt and request Riyadh location pin",
        "Introduce aromatic oils (Lavender/Eucalyptus) premium upgrades"
      ],
      lastAudited: "2026-07-19T06:10:00-07:00"
    }
  },
  {
    id: "lead-02",
    name: "Yousef Al-Otaibi",
    phone: "+966 55 987 6543",
    email: "yousef.otaibi@outlook.sa",
    company: "Riyadh Tech District",
    industry: "Software Engineering",
    productOfInterest: "Swedish Massage & Reflexology Combo (120 min)",
    status: "Proposal",
    engagementScore: 78,
    optIn: true,
    lastContacted: "2026-07-18T22:12:00-07:00",
    notes: "Saw Instagram Reel ad for Riyadh relaxation spa. Wants to know if there's an active discount for first-time bookings this weekend.",
    chatHistory: [
      {
        id: "msg-02-01",
        sender: "lead",
        text: "Hi! Do you have any special packages or first-time customer offers for massage in Riyadh?",
        timestamp: "2026-07-18T22:02:00-07:00",
        status: "read"
      },
      {
        id: "msg-02-02",
        sender: "agent",
        text: "Hi Yousef! Yes! We have a special package for our premium Swedish Massage & Reflexology combo. Usually 500 SAR, but you get a 15% discount today. Would you like to check available slots?",
        timestamp: "2026-07-18T22:12:00-07:00",
        status: "read"
      }
    ],
    pendingFollowUp: true,
    followUpReason: "Send active weekend calendar slots and follow up on discount offer.",
    suggestedFollowUpMsg: "Hi Yousef, checking in! We have slots open this Friday afternoon for your Swedish Massage combo (425 SAR instead of 500 SAR). Would you like to secure a session?",
    qualification: {
      status: "Warm Opportunity",
      score: 80,
      budget: "Seeking intro discount. Budget range around 350 - 450 SAR.",
      authority: "Direct customer seeking stress and sitting fatigue relief.",
      need: "Relieve shoulder and back stiffness from long sitting hours at tech job.",
      timeline: "This Friday afternoon (Weekend relaxation).",
      summary: "Yousef is highly interested in Swedish Massage & Reflexology in Riyadh. Responsive to promotional discounts. Needs immediate scheduling options.",
      nextSteps: [
        "Send Friday afternoon schedule list",
        "Share VIP Spa location in Riyadh (Al-Yasmin district)",
        "Confirm discounted booking code activation"
      ],
      lastAudited: "2026-07-19T06:00:00-07:00"
    }
  },
  {
    id: "lead-03",
    name: "Abdulrahman bin Khalid",
    phone: "+966 54 222 3344",
    email: "abdulrahman.k@giga-projects.gov.sa",
    company: "Qiddiya Development",
    industry: "Public Sector Director",
    productOfInterest: "Hot Stone Therapeutic Massage (90 min)",
    status: "New",
    engagementScore: 45,
    optIn: true,
    lastContacted: "2026-07-19T02:00:00-07:00",
    notes: "Lead generated from TikTok lead capture form. Wants high privacy luxury service. Inquired about professional credentials of therapists.",
    chatHistory: [
      {
        id: "msg-03-01",
        sender: "lead",
        text: "هل لديكم غرف مساج خاصة بالكامل مجهزة لكبار الشخصيات وهل الطاقم معتمد ومرخص؟",
        timestamp: "2026-07-19T02:00:00-07:00",
        status: "read"
      }
    ],
    pendingFollowUp: false,
    qualification: {
      status: "Nurturing",
      score: 62,
      budget: "Premium high-end luxury budget. Willing to pay premium for strict confidentiality.",
      authority: "Executive decision-maker (Director level).",
      need: "Absolute privacy, premium sanitized room environment, certified professional massage therapist.",
      timeline: "Flexible (Wants to schedule in next 10-14 days).",
      summary: "Abdulrahman seeks executive-level massage luxury in Riyadh. High value target but requires assurance of hygiene standards and official therapist certifications first.",
      nextSteps: [
        "Send Arabic PDF catalog displaying our VIP Private Suites in Riyadh",
        "Share details about therapist licensing, health certificates, and sanitization protocols",
        "Offer to arrange a direct callback for bespoke coordination"
      ],
      lastAudited: "2026-07-19T05:30:00-07:00"
    }
  },
  {
    id: "lead-04",
    name: "Faisal Al-Qahtani",
    phone: "+966 56 444 5566",
    email: "faisal.qahtani@saudigroupholding.com",
    company: "Saudi Group Holding",
    industry: "Real Estate Investment",
    productOfInterest: "VIP Luxury Gift Voucher",
    status: "Contacted",
    engagementScore: 55,
    optIn: false,
    lastContacted: "2026-07-15T11:45:00-07:00",
    notes: "Interacted with our Snapchat promotional filter for Men's Spa Gift Cards. Wants to purchase a massage voucher for his business partner.",
    chatHistory: [
      {
        id: "msg-04-01",
        sender: "agent",
        text: "مرحباً أستاذ فيصل! لتأكيد تفعيل تواصلك وتلقي عروض هدايا ومساج الرجال بالرياض، يرجى الرد على هذه الرسالة لتأكيد رغبتك.",
        timestamp: "2026-07-15T11:45:00-07:00",
        status: "delivered"
      }
    ],
    pendingFollowUp: true,
    followUpReason: "Follow up in friendly tone to secure opt-in and present gift card packages.",
    suggestedFollowUpMsg: "أهلاً بك أستاذ فيصل، يسعدنا خدمتك لتجهيز بطاقة إهداء مساج فاخرة لشركائك. لدينا باقات إهداء VIP مميزة جداً تشمل التوصيل الفخم للبطاقة. هل ترغب برؤية النماذج؟",
    qualification: {
      status: "Nurturing",
      score: 55,
      budget: "Corporate gifting budget (500 - 1000 SAR range).",
      authority: "Decision maker purchasing corporate reward/gift.",
      need: "High-quality, prestigious relaxation gift presentation.",
      timeline: "End of month.",
      summary: "Faisal wants to purchase a luxury massage gift voucher in Riyadh. Non-responsive to initial automated opt-in. Needs manual reachout with visual catalog options.",
      nextSteps: [
        "Send samples of physical VIP gift box and digital card options via WhatsApp",
        "Suggest our bestseller 'Imperial Relaxation Package' for gifting",
        "Inquire if he wants to add a custom personalized message on the voucher"
      ],
      lastAudited: "2026-07-19T05:45:00-07:00"
    }
  },
  {
    id: "lead-05",
    name: "Carlos S. (Riyadh Expat)",
    phone: "+966 53 111 2233",
    email: "carlos.expat@aramco.sa",
    company: "Aramco Riyadh",
    industry: "Energy Engineering",
    productOfInterest: "Thai Stretch & Foot Massage Combo (90 min)",
    status: "Closed Won",
    engagementScore: 98,
    optIn: true,
    lastContacted: "2026-07-19T04:10:00-07:00",
    notes: "Highly satisfied repeat customer. Booking finalized for this Thursday. Prefers Therapist Somchai for deep traditional Thai stretches.",
    chatHistory: [
      {
        id: "msg-05-01",
        sender: "lead",
        text: "Your traditional Thai massage last week was wonderful. Can I book another session for this Thursday at 6:00 PM? Preferably with Therapist Somchai.",
        timestamp: "2026-07-19T04:00:00-07:00",
        status: "read"
      },
      {
        id: "msg-05-02",
        sender: "agent",
        text: "Hello Carlos! Thank you so much for the feedback! Yes, Therapist Somchai is available this Thursday at 6:00 PM. I have confirmed your slot. Looking forward to welcoming you!",
        timestamp: "2026-07-19T04:10:00-07:00",
        status: "read"
      }
    ],
    pendingFollowUp: false,
    qualification: {
      status: "Qualified",
      score: 100,
      budget: "Paid premium spa member. Regular weekly buyer (350 SAR per session).",
      authority: "Direct repeat buyer.",
      need: "Weekly athletic stretching and recovery routine.",
      timeline: "Completed (Booked for Thursday 6:00 PM).",
      summary: "Carlos is a highly valued regular customer. Converted and scheduled successfully on Thursday with Somchai. Loyalty is established.",
      nextSteps: [
        "Ensure Therapist Somchai and premium VIP room are ready on Thursday at 5:45 PM",
        "Send automatic WhatsApp reminder 4 hours prior to the session",
        "Offer loyalty massage stamp cards on check-out to incentivize monthly retention"
      ],
      lastAudited: "2026-07-19T05:00:00-07:00"
    }
  }
];

export const initialCampaigns: Campaign[] = [
  {
    id: "camp-01",
    name: "Riyadh Friday Relaxation Blast",
    date: "2026-07-17",
    targetGroup: "Men seeking massage Riyadh",
    status: "completed",
    totalRecipients: 45,
    sentCount: 45,
    openCount: 40,
    replyCount: 18,
    templateText: "أهلاً بك {{name}}! عطلة نهاية أسبوع مريحة بانتظارك. احصل على مساج فاخر في الرياض اليوم مع خصم 15% للخدمة المنزلية أو بالفرع. هل ترغب بحجز موعد؟",
    recipients: [
      {
        name: "Bandar Al-Sudairy",
        phone: "+966 50 111 2233",
        industry: "Corporate",
        product: "VIP Deep Tissue",
        personalizedMessage: "أهلاً بك أستاذ بندر! عطلة نهاية أسبوع مريحة بانتظارك. احصل على مساج فاخر في الرياض اليوم مع خصم 15% للخدمة المنزلية أو بالفرع. هل ترغب بحجز موعد؟",
        status: "replied",
        replyText: "نعم، متى المواعيد المتاحة غداً بعد العصر؟"
      },
      {
        name: "Majed Al-Ghamdi",
        phone: "+966 55 222 3344",
        industry: "Finance",
        product: "Swedish Massage",
        personalizedMessage: "أهلاً بك أستاذ ماجد! عطلة نهاية أسبوع مريحة بانتظارك. احصل على مساج فاخر في الرياض اليوم مع خصم 15% للخدمة المنزلية أو بالفرع. هل ترغب بحجز موعد؟",
        status: "read"
      }
    ]
  },
  {
    id: "camp-02",
    name: "Luxury Home Service Launch",
    date: "2026-07-19",
    targetGroup: "VIP Riyadh Men Segment",
    status: "draft",
    totalRecipients: 3,
    sentCount: 0,
    openCount: 0,
    replyCount: 0,
    templateText: "مرحباً أستاذ {{name}}، أطلقنا خدمة المساج المنزلي الفاخرة بالرياض مع طاقم أخصائيين معتمدين وسرير مساج فاخر معقم. هل ترغب برؤية قائمة الباقات المتوفرة؟",
    recipients: [
      {
        name: "Abdulrahman bin Khalid",
        phone: "+966 54 222 3344",
        industry: "Public Sector",
        product: "VIP Home Massage",
        personalizedMessage: "مرحباً أستاذ عبدالرحمن، أطلقنا خدمة المساج المنزلي الفاخرة بالرياض مع طاقم أخصائيين معتمدين وسرير مساج فاخر معقم. هل ترغب برؤية قائمة الباقات المتوفرة؟",
        status: "pending"
      }
    ]
  }
];

export const sampleSheetData = [
  { Name: "Bandar Al-Sudairy", Phone: "+966 50 111 2233", Industry: "Olaya Corporate", Product: "VIP Deep Tissue Massage" },
  { Name: "Majed bin Abdullah", Phone: "+966 55 222 3344", Industry: "Al-Yasmin Resident", Product: "Swedish Home Massage" },
  { Name: "Sultan Al-Ghamdi", Phone: "+966 54 333 4455", Industry: "Al-Malaz Finance", Product: "Thai Stretch Therapy" },
  { Name: "Tariq Mansour", Phone: "+966 53 444 5566", Industry: "Diriyah Corporate", Product: "Reflexology & Hot Stone" }
];

export const initialLogs: AgentLog[] = [
  {
    id: "log-01",
    timestamp: "2026-07-19T05:00:00-07:00",
    level: "info",
    category: "lead_scan",
    message: "CRM Lead scanning active for Riyadh Men's Massage business. Scanning Social Media Channels."
  },
  {
    id: "log-02",
    timestamp: "2026-07-19T05:15:00-07:00",
    level: "warning",
    category: "followup",
    message: "Faisal Al-Qahtani has not responded to WhatsApp opt-in. Suggesting high-fidelity friendly Arabic follow-up proposal."
  },
  {
    id: "log-03",
    timestamp: "2026-07-19T05:45:00-07:00",
    level: "success",
    category: "draft",
    message: "Arabic reservation-oriented follow-up message crafted dynamically for Fahad Al-Shammari (Home deep tissue booking)."
  }
];

export const initialTemplates: WhatsAppTemplate[] = [
  {
    id: "tpl-01",
    title: "VIP Home Massage Booking Confirmation",
    category: "VIP Home Service",
    targetServiceType: "VIP Home Service",
    text: "أهلاً بك أستاذ {lead_name}! تم تسجيل طلبك لخدمة {service_type} الفاخرة في الرياض. أخصائي المساج المعتمد جاهز ومعه السرير الطبي الفندقي والزيوت الطبيعية. يرجى تزويدنا بموقعك الدقيق للتوجه فوراً.",
    isFavorite: true,
    usageCount: 28,
    lastUsed: "2026-07-30T05:00:00-07:00"
  },
  {
    id: "tpl-02",
    title: "Weekend Special Discount (15% Off)",
    category: "Pricing",
    targetServiceType: "General",
    text: "مرحباً {lead_name}! يسعدنا تقديم خصم حصري 15% على باقة {service_type}. السعر الحالي 340 ريال فقط بدلاً من 400 ريال شاملة الخدمات والزيوت العطرية. هل نعتمد حجزك اليوم؟",
    isFavorite: true,
    usageCount: 22,
    lastUsed: "2026-07-29T14:30:00-07:00"
  },
  {
    id: "tpl-03",
    title: "Al-Yasmin & Al-Malqa Branch Location Pin",
    category: "Location",
    targetServiceType: "In-Spa Branch Visit",
    text: "أهلاً أستاذ {lead_name}، يسعدنا استقبالك في فرعنا الفاخر بالرياض - حي الياسمين. رابط موقع القوقل ماب: https://maps.google.com/?q=Riyadh+Spa. أوقات العمل من 10 ص حتى 11 م.",
    isFavorite: true,
    usageCount: 35,
    lastUsed: "2026-07-30T04:15:00-07:00"
  },
  {
    id: "tpl-04",
    title: "Sports Recovery & Muscle Stiffness Consultation",
    category: "Booking",
    targetServiceType: "Sports Recovery",
    text: "أهلاً أستاذ {lead_name}، بخصوص استفسارك عن {service_type} للرياضيين؛ أخصائيونا متخصصون في فك تشنجات عضلات الظهر والأكتاف وتحسين الدورة الدموية. لدينا أوقات متاحة اليوم مساءً، متى تفضل الجلسة؟",
    isFavorite: true,
    usageCount: 19,
    lastUsed: "2026-07-29T20:10:00-07:00"
  },
  {
    id: "tpl-05",
    title: "Hypoallergenic Organic Oils & Hygiene Assurance",
    category: "General",
    targetServiceType: "General",
    text: "أهلاً أستاذ {lead_name}، نحرص على أعلى معايير التعقيم وتوفير زيوت علاجية طبيعية 100% خالية من العطور تناسب البشرة الحساسة مع مفارش وأدوات ذات استخدام واحد.",
    isFavorite: false,
    usageCount: 14,
    lastUsed: "2026-07-28T11:00:00-07:00"
  },
  {
    id: "tpl-06",
    title: "Post-Session Loyalty Stamp & 48h Follow-up",
    category: "Follow-up",
    targetServiceType: "General",
    text: "أهلاً أستاذ {lead_name}، نتمنى أن تكون جلسة {service_type} قد نالت رضاك وأراحت عضلاتك! تم إضافة نقطة جديدة إلى بطاقة ولاء المساج الفاخر الخاصة بك. يسعدنا استقبال تقييمك وتأكيد موعدك القادم.",
    isFavorite: true,
    usageCount: 16,
    lastUsed: "2026-07-27T18:20:00-07:00"
  },
  {
    id: "tpl-07",
    title: "Corporate Wellness Program & On-Site Massage",
    category: "Booking",
    targetServiceType: "Corporate & Executive Wellness",
    text: "سعادة الأستاذ {lead_name}، يسرنا في مركز المساج الفاخر بالرياض تقديم برنامج العافية والاسترخاء المكتبي لمنسوبي شركة {company}. جلسات {service_type} تخفف إجهاد العمل وتعزز النشاط. هل نعتمد موعد {booking_time} لتنسيق التجربة؟",
    isFavorite: true,
    usageCount: 11,
    lastUsed: "2026-07-26T15:40:00-07:00"
  }
];
