export interface PlaceholderRelevance {
  tag: string;
  legacyTag: string;
  label: string;
  labelAr: string;
  priority: "required" | "recommended" | "optional";
  reason: string;
  reasonAr: string;
  example: string;
  suggestedContextAr: string;
  suggestedContextEn: string;
}

export interface ServiceTypeConfig {
  id: string;
  label: string;
  labelAr: string;
  categoryHint: string;
  badgeColor: string;
  description: string;
  descriptionAr: string;
  placeholders: PlaceholderRelevance[];
}

export const SERVICE_TYPE_CONFIGS: ServiceTypeConfig[] = [
  {
    id: "VIP_HOME",
    label: "VIP Home Service",
    labelAr: "خدمة منزلية فاخرة (فيلا / قصر)",
    categoryHint: "VIP Home Service",
    badgeColor: "rose",
    description: "Certified therapist dispatched to luxury residences across Riyadh with hotel-grade massage bed & natural oils.",
    descriptionAr: "إرسال أخصائي مساج معتمد مع سرير طبي فندقي وزيوت طبيعية لموقع العميل بالرياض.",
    placeholders: [
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Lead Name",
        labelAr: "اسم العميل",
        priority: "required",
        reason: "Personalized VIP greeting establishes trust with executive & villa clients.",
        reasonAr: "مخاطبة العميل باسمه الكريم تعكس مستوى الضيافة الفاخرة للخدمة المنزلية.",
        example: "Bandar Al-Sudairy",
        suggestedContextAr: "أهلاً بك أستاذ {lead_name}",
        suggestedContextEn: "Dear Mr. {lead_name}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Service Type",
        labelAr: "نوع الجلسة والمدة",
        priority: "required",
        reason: "Specifies exact therapy (Deep Tissue, Swedish) so therapist prepares proper equipment & organic oils.",
        reasonAr: "تحديد باقة المساج بدقة لضمان تجهيز الأخصائي بالمعدات والزيوت الطبية الملائمة.",
        example: "Home Deep Tissue (90 min)",
        suggestedContextAr: "لجلسة {service_type} الفاخرة",
        suggestedContextEn: "for your {service_type} session"
      },
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "District / Residence",
        labelAr: "الحي السكني / الموقع",
        priority: "required",
        reason: "Essential for home service dispatch to identify client's residential neighborhood (e.g. Al-Malqa, Al-Nakheel) or compound in Riyadh.",
        reasonAr: "ضروري جداً للخدمة المنزلية لتحديد الحي السكني بالرياض (كالملقا أو النخيل) لتوجيه الأخصائي فوراً.",
        example: "Al-Malqa, Riyadh",
        suggestedContextAr: "في مقركم بحي {company} بالرياض",
        suggestedContextEn: "at your residence in {company}"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Arrival Time Slot",
        labelAr: "موعد وتوقيت الوصول",
        priority: "recommended",
        reason: "Crucial for coordinating therapist transit and locking arrival window amid Riyadh traffic.",
        reasonAr: "مهم لتنسيق وقت انطلاق الأخصائي وتفادي زحام الرياض وتثبيت موعد الجلسة.",
        example: "Today at 8:30 PM",
        suggestedContextAr: "في الموعد المناسب لكم {booking_time}",
        suggestedContextEn: "at your requested slot {booking_time}"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "All-Inclusive Rate",
        labelAr: "السعر الشامل",
        priority: "recommended",
        reason: "Provides full transparency that home visit travel, setup, and oils are fully covered.",
        reasonAr: "تأكيد السعر الشامل للمساج المنزلي بما فيه الانتقال والتعقيم والزيوت الفاخرة.",
        example: "340 SAR (All-Inclusive)",
        suggestedContextAr: "بقيمة {pricing} شاملة الانتقال والزيوت",
        suggestedContextEn: "for {pricing} all inclusive"
      },
      {
        tag: "{phone}",
        legacyTag: "{{phone}}",
        label: "Phone Contact",
        labelAr: "رقم الاتصال السريع",
        priority: "optional",
        reason: "Contact for therapist arrival at gated compound or villa entrance.",
        reasonAr: "رقم اتصال مباشر للتنسيق عند بوابة المجمع أو الفيلا.",
        example: "+966 50 111 2233",
        suggestedContextAr: "للتواصل السريع: {phone}",
        suggestedContextEn: "Direct mobile: {phone}"
      }
    ]
  },
  {
    id: "CORPORATE",
    label: "Corporate & Executive Wellness",
    labelAr: "مساج شركات ومكاتب تنفيذية",
    categoryHint: "Booking",
    badgeColor: "blue",
    description: "Tailored on-site ergonomic relaxation and executive stress-relief packages for Riyadh headquarters & business towers.",
    descriptionAr: "باقات استرخاء وتخفيف إجهاد العمل لمقرات الشركات والأبراج التجارية بالرياض.",
    placeholders: [
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "Company / Headquarters",
        labelAr: "اسم الشركة / المقر التجاري",
        priority: "required",
        reason: "Essential for corporate B2B contracts to specify enterprise name, tower (KAFD, Olaya), and billing entity.",
        reasonAr: "ضروري لعقود الشركات لذكر اسم المؤسسة أو المقر المكتبي (كافد، العليا) وتجهيز الفاتورة.",
        example: "Olaya Business Center",
        suggestedContextAr: "لمنسوبي شركة {company} الموقرة",
        suggestedContextEn: "for the executive team at {company}"
      },
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Executive Contact",
        labelAr: "المسؤول / متخذ القرار",
        priority: "required",
        reason: "Addressed to HR Director, Wellness Manager, or Executive Decision Maker.",
        reasonAr: "مخاطبة مدير الموارد البشرية أو المدير التنفيذي المسؤول عن برنامج العافية.",
        example: "Sultan Al-Ghamdi",
        suggestedContextAr: "سعادة الأستاذ {lead_name}",
        suggestedContextEn: "Dear Mr. {lead_name}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Corporate Package",
        labelAr: "باقة المساج المكتبي",
        priority: "required",
        reason: "Clarifies ergonomic chair sessions, neck/shoulder therapy, or private executive suite setup.",
        reasonAr: "يوضح نوع الجلسة المكتبي (مساج كراسي مريح أو مساج أكتاف ورقبة تنفيذي).",
        example: "Office Ergonomic Stress-Relief",
        suggestedContextAr: "برنامج العافية {service_type}",
        suggestedContextEn: "the {service_type} corporate package"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "Corporate Rate / B2B Quote",
        labelAr: "عرض الأسعار الخاص للشركات",
        priority: "recommended",
        reason: "Highlights group volume discount or custom per-employee corporate rate.",
        reasonAr: "توضيح الخصم المؤسسي للباقات الجماعية المعتمدة للشركات.",
        example: "Special B2B Rate: 280 SAR / person",
        suggestedContextAr: "بعرض سعر خاص للشركات {pricing}",
        suggestedContextEn: "at our exclusive corporate rate {pricing}"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Wellness Day Timing",
        labelAr: "توقيت يوم العافية المكتبي",
        priority: "recommended",
        reason: "Schedules corporate wellness hours during or after office shifts.",
        reasonAr: "تحديد ساعات الجلسات أثناء الدوام الرسمي أو بعده لضمان راحة الموظفين.",
        example: "Next Wednesday 10 AM - 4 PM",
        suggestedContextAr: "خلال موعد {booking_time}",
        suggestedContextEn: "scheduled during {booking_time}"
      },
      {
        tag: "{phone}",
        legacyTag: "{{phone}}",
        label: "Procurement Phone",
        labelAr: "هاتف التنسيق الإداري",
        priority: "optional",
        reason: "Point of contact for building gate security clearance.",
        reasonAr: "للتنسيق مع أمن المبنى وتصاريح الدخول للأخصائيين.",
        example: "+966 11 456 7890",
        suggestedContextAr: "رقم المتابعة: {phone}",
        suggestedContextEn: "Coordinator phone: {phone}"
      }
    ]
  },
  {
    id: "IN_SPA",
    label: "In-Spa Branch Visit",
    labelAr: "زيارة الفرع الفاخر (الياسمين / الملقا)",
    categoryHint: "Location",
    badgeColor: "emerald",
    description: "Private hydrotherapy, Moroccan bath, and serene massage suites at luxury Riyadh branches.",
    descriptionAr: "أجنحة خاصة وحمام مغربي ملكي ومساج استرخائي في فروعنا الفاخرة بالرياض.",
    placeholders: [
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Guest Name",
        labelAr: "اسم الضيف الكريم",
        priority: "required",
        reason: "VIP front-desk greeting upon arrival at the branch.",
        reasonAr: "استقبال الضيف باسمه الكريم عند وصوله للاستقبال في الفرع.",
        example: "Yousef Al-Otaibi",
        suggestedContextAr: "أهلاً بك أستاذ {lead_name}",
        suggestedContextEn: "Welcome Mr. {lead_name}"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Spa Slot Reservation",
        labelAr: "موعد الحجز بالفرع",
        priority: "required",
        reason: "Critical to reserve physical spa suite and prevent overlapping therapist bookings.",
        reasonAr: "ضروري لتثبيت حجز الجناح الخاص في الفرع وجدولة الأخصائي المعتمد.",
        example: "Friday at 5:00 PM",
        suggestedContextAr: "في موعدكم المؤكد {booking_time}",
        suggestedContextEn: "for your reserved appointment {booking_time}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Treatment Package",
        labelAr: "باقة المساج المختارة",
        priority: "required",
        reason: "Specifies Moroccan bath setup, Swedish massage suite, or reflexology room.",
        reasonAr: "تحديد الباقة لتهيئة غرفة البخار أو جناح المساج السويدي قبل وصول العميل.",
        example: "Royal Moroccan Bath & Swedish Combo",
        suggestedContextAr: "لباقة {service_type}",
        suggestedContextEn: "for {service_type}"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "Branch Promo Rate",
        labelAr: "سعر الباقة والخصم",
        priority: "recommended",
        reason: "Confirms branch seasonal offer, package inclusions, and VAT.",
        reasonAr: "تأكيد سعر الباقة بالفرع شامل الضريبة والخدمات المرفقة.",
        example: "425 SAR (Save 15%)",
        suggestedContextAr: "بسعر العرض الحصري {pricing}",
        suggestedContextEn: "at the promotional rate {pricing}"
      },
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "Branch District Location",
        labelAr: "حي الفرع الأقرب",
        priority: "optional",
        reason: "Recommends Al-Yasmin or Al-Malqa branch closest to client.",
        reasonAr: "توجيه العميل للفرع الأقرب في حي الياسمين أو الملقا بالرياض.",
        example: "Al-Yasmin Branch, Riyadh",
        suggestedContextAr: "في فرعنا بحي {company}",
        suggestedContextEn: "at our {company} branch"
      },
      {
        tag: "{phone}",
        legacyTag: "{{phone}}",
        label: "Branch WhatsApp Support",
        labelAr: "واتساب الفرع",
        priority: "optional",
        reason: "Shared for sending GPS Google Maps live pin.",
        reasonAr: "لإرسال لوكيشن قوقل ماب وإحداثيات مواقف الفرع.",
        example: "+966 50 999 8877",
        suggestedContextAr: "لأي استفسار: {phone}",
        suggestedContextEn: "Branch line: {phone}"
      }
    ]
  },
  {
    id: "SPORTS",
    label: "Sports Recovery & Deep Muscle",
    labelAr: "استشفاء وتأهيل رياضي",
    categoryHint: "Booking",
    badgeColor: "amber",
    description: "Decompression of tight muscle groups, myofascial release, and athletic stiffness relief.",
    descriptionAr: "فك تشنجات العضلات العميقة وتحسين المرونة وتخفيف آلام التمارين الرياضية.",
    placeholders: [
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Athlete / Client Name",
        labelAr: "اسم الكابتن / العميل",
        priority: "required",
        reason: "Personalized intake for athletic conditioning.",
        reasonAr: "مخاطبة الرياضي باهتمام شخصي لبناء خطة استشفاء مناسبة.",
        example: "Captain Nawaf",
        suggestedContextAr: "أهلاً كابتن {lead_name}",
        suggestedContextEn: "Hello Captain {lead_name}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Recovery Protocol",
        labelAr: "نوع تقنية الاستشفاء",
        priority: "required",
        reason: "Identifies athletic focus (lower back, hamstrings, rotator cuff, hypervolt gun).",
        reasonAr: "تحديد مناطق الشد العضلي والتقنية المطلوبة (أكتاف، أسفل الظهر، أرجل).",
        example: "Sports Recovery & Deep Tension Relief",
        suggestedContextAr: "لجلسة {service_type}",
        suggestedContextEn: "for your {service_type} protocol"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Recovery Window",
        labelAr: "توقيت الجلسة المثالي",
        priority: "recommended",
        reason: "Scheduling session within optimal 24-48 hour window post-workout.",
        reasonAr: "تحديد وقت الجلسة خلال 24-48 ساعة بعد التمرين لتحقيق أقصى استشفاء لعضلاتك.",
        example: "Tonight at 9:00 PM",
        suggestedContextAr: "في التوقيت الأنسب لعضلاتك {booking_time}",
        suggestedContextEn: "scheduled at {booking_time}"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "Session Rate / Package",
        labelAr: "تكلفة الجلسة / الباقة الرياضية",
        priority: "recommended",
        reason: "Outlines single athlete session or multi-session recovery pass.",
        reasonAr: "توضيح سعر الجلسة الفردية أو باقة الاستشفاء الأسبوعية للرياضيين.",
        example: "350 SAR (Recovery Pass)",
        suggestedContextAr: "بتكلفة {pricing} للجلسة",
        suggestedContextEn: "at {pricing}"
      },
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "Fitness Club / District",
        labelAr: "النادي / الحي",
        priority: "optional",
        reason: "Fitness center location or home recovery address.",
        reasonAr: "موقع النادي الرياضي أو الحي السكني للخدمة.",
        example: "Fitness Time Olaya",
        suggestedContextAr: "بالقرب من ناديكم في {company}",
        suggestedContextEn: "near your club in {company}"
      }
    ]
  },
  {
    id: "HOT_STONE",
    label: "Hot Stone & Therapeutic",
    labelAr: "مساج أحجار بركانية ساخنة وعلاجي",
    categoryHint: "Booking",
    badgeColor: "purple",
    description: "Heated basalt volcanic stones placed on meridian points with calming herbal aroma.",
    descriptionAr: "جلسات أحجار بازلتية بركانية ساخنة وزيوت عشبية مهدئة لفك التوتر العصبي والعضلي.",
    placeholders: [
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Client Name",
        labelAr: "اسم العميل",
        priority: "required",
        reason: "Personal greeting for therapeutic wellness care.",
        reasonAr: "مخاطبة العميل باسمه لتقديم الرعاية الاسترخائية والعلاجية.",
        example: "Abdulrahman",
        suggestedContextAr: "أهلاً بك أستاذ {lead_name}",
        suggestedContextEn: "Dear Mr. {lead_name}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Therapy Selection",
        labelAr: "نوع الجلسة العلاجية",
        priority: "required",
        reason: "Confirms volcanic stone heating & organic aroma infusion.",
        reasonAr: "تأكيد جلسة الأحجار البركانية وتجهيز الزيوت العطرية المهدئة.",
        example: "Hot Stone Therapeutic Massage (90 min)",
        suggestedContextAr: "لجلسة {service_type}",
        suggestedContextEn: "for your {service_type} therapy"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Pre-Heating Schedule",
        labelAr: "موعد تسخين الأحجار والجلسة",
        priority: "recommended",
        reason: "Natural basalt stones require 30 minutes to warm to 55°C therapeutic temperature.",
        reasonAr: "الأحجار البركانية تتطلب 30 دقيقة تسخين مسبق لتصل لحرارة الاسترخاء المثالية.",
        example: "Tonight at 8:00 PM",
        suggestedContextAr: "في الموعد المحدد {booking_time}",
        suggestedContextEn: "at your scheduled time {booking_time}"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "Therapy Rate",
        labelAr: "سعر الجلسة العلاجية",
        priority: "recommended",
        reason: "States stone treatment pricing.",
        reasonAr: "توضيح سعر جلسة الأحجار الساخنة الفاخرة.",
        example: "380 SAR",
        suggestedContextAr: "بسعر {pricing}",
        suggestedContextEn: "priced at {pricing}"
      },
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "Location / Neighborhood",
        labelAr: "الموقع / الحي",
        priority: "optional",
        reason: "Location specification.",
        reasonAr: "تحديد الحي أو الفرع.",
        example: "Al-Sahafa, Riyadh",
        suggestedContextAr: "في موقعكم بحي {company}",
        suggestedContextEn: "in {company}"
      }
    ]
  },
  {
    id: "GENERAL",
    label: "General / Multi-Service",
    labelAr: "عام لكافة الخدمات والمتابعة",
    categoryHint: "General",
    badgeColor: "slate",
    description: "Versatile follow-up, pricing inquiry, and customer care templates adaptable to any inquiry.",
    descriptionAr: "قوالب متابعة وخدمة عملاء عامة تناسب كافة أنواع الاستفسارات.",
    placeholders: [
      {
        tag: "{lead_name}",
        legacyTag: "{{name}}",
        label: "Lead Name",
        labelAr: "اسم العميل",
        priority: "required",
        reason: "Standard personalization across all Riyadh customer outreach.",
        reasonAr: "ضروري للمخاطبة الشخصية وبناء علاقة ودية مع العميل.",
        example: "Fahad",
        suggestedContextAr: "أهلاً بك أستاذ {lead_name}",
        suggestedContextEn: "Hello {lead_name}"
      },
      {
        tag: "{service_type}",
        legacyTag: "{{product}}",
        label: "Service Reference",
        labelAr: "الخدمة المستفسر عنها",
        priority: "recommended",
        reason: "Recaps the requested package for clear customer communication.",
        reasonAr: "تذكير العميل بالخدمة التي استفسر عنها لزيادة معدل الرد والإغلاق.",
        example: "Luxury Massage Package",
        suggestedContextAr: "بخصوص استفسارك عن {service_type}",
        suggestedContextEn: "regarding your interest in {service_type}"
      },
      {
        tag: "{pricing}",
        legacyTag: "{{pricing}}",
        label: "Pricing / Quote",
        labelAr: "السعر أو العرض",
        priority: "optional",
        reason: "Present whenever discussing quotes or discount campaigns.",
        reasonAr: "مفيد عند الحديث عن الخصومات أو تأكيد التكلفة.",
        example: "Special Price: {pricing}",
        suggestedContextAr: "بعرض خاص {pricing}",
        suggestedContextEn: "with our special offer {pricing}"
      },
      {
        tag: "{company}",
        legacyTag: "{{company}}",
        label: "District / Residence",
        labelAr: "الحي / الموقع",
        priority: "optional",
        reason: "Used when referencing delivery or location.",
        reasonAr: "اختياري لتحديد الحي أو جهة العمل.",
        example: "Riyadh",
        suggestedContextAr: "في {company}",
        suggestedContextEn: "in {company}"
      },
      {
        tag: "{booking_time}",
        legacyTag: "{{time}}",
        label: "Time Slot",
        labelAr: "الموعد المقترح",
        priority: "optional",
        reason: "Appointment timing if booking is requested.",
        reasonAr: "اقتراح موعد متاح.",
        example: "Today evening",
        suggestedContextAr: "في وقت {booking_time}",
        suggestedContextEn: "at {booking_time}"
      }
    ]
  }
];

/**
 * Checks whether a given tag or its legacy equivalent exists in the message text.
 */
export function isPlaceholderPresent(text: string, tag: string): boolean {
  if (!text) return false;
  const t = text.toLowerCase();
  const cleanTag = tag.toLowerCase();

  if (cleanTag === "{lead_name}" || cleanTag === "{{name}}") {
    return /\{lead_name\}|\{\{name\}\}/i.test(t);
  }
  if (cleanTag === "{service_type}" || cleanTag === "{{product}}") {
    return /\{service_type\}|\{\{product\}\}/i.test(t);
  }
  if (cleanTag === "{company}" || cleanTag === "{{company}}") {
    return /\{company\}|\{\{company\}\}/i.test(t);
  }
  if (cleanTag === "{phone}" || cleanTag === "{{phone}}") {
    return /\{phone\}|\{\{phone\}\}/i.test(t);
  }
  if (cleanTag === "{pricing}" || cleanTag === "{{pricing}}") {
    return /\{pricing\}|\{\{pricing\}\}/i.test(t);
  }
  if (cleanTag === "{booking_time}" || cleanTag === "{{time}}") {
    return /\{booking_time\}|\{\{time\}\}/i.test(t);
  }

  return t.includes(cleanTag);
}

export interface AnalysisResult {
  serviceConfig: ServiceTypeConfig;
  requiredPlaceholders: PlaceholderRelevance[];
  recommendedPlaceholders: PlaceholderRelevance[];
  optionalPlaceholders: PlaceholderRelevance[];
  missingRequired: PlaceholderRelevance[];
  missingRecommended: PlaceholderRelevance[];
  presentTags: string[];
  completenessScore: number;
  status: "complete" | "recommended_missing" | "critical_missing";
  statusMessageAr: string;
  statusMessageEn: string;
  suggestedCompletionPhraseAr: string;
}

/**
 * Analyses template text against the selected service type.
 * Detects which placeholders are relevant and highlights missing ones.
 */
export function analyzeTemplatePlaceholders(
  text: string,
  serviceTypeId: string
): AnalysisResult {
  const config =
    SERVICE_TYPE_CONFIGS.find((c) => c.id === serviceTypeId) ||
    SERVICE_TYPE_CONFIGS[SERVICE_TYPE_CONFIGS.length - 1]; // Fallback to GENERAL

  const requiredPlaceholders = config.placeholders.filter((p) => p.priority === "required");
  const recommendedPlaceholders = config.placeholders.filter((p) => p.priority === "recommended");
  const optionalPlaceholders = config.placeholders.filter((p) => p.priority === "optional");

  const missingRequired = requiredPlaceholders.filter((p) => !isPlaceholderPresent(text, p.tag));
  const missingRecommended = recommendedPlaceholders.filter((p) => !isPlaceholderPresent(text, p.tag));

  const presentTags = config.placeholders
    .filter((p) => isPlaceholderPresent(text, p.tag))
    .map((p) => p.tag);

  // Score calculation:
  // Required: weight 60%, Recommended: weight 30%, Optional: weight 10%
  const totalRelevant = requiredPlaceholders.length + recommendedPlaceholders.length;
  const presentRelevant =
    requiredPlaceholders.length - missingRequired.length +
    (recommendedPlaceholders.length - missingRecommended.length);
  
  const completenessScore = totalRelevant > 0
    ? Math.round((presentRelevant / totalRelevant) * 100)
    : 100;

  let status: AnalysisResult["status"] = "complete";
  let statusMessageAr = "الرسالة مكتملة وتتضمن جميع المتغيرات الموصى بها لهذه الخدمة!";
  let statusMessageEn = "Optimal! All essential placeholders for this service are present.";

  if (missingRequired.length > 0) {
    status = "critical_missing";
    const missingNames = missingRequired.map((m) => m.tag).join(" و ");
    statusMessageAr = `تنبيه: ينقص الرسالة متغيرات أساسية هامة لخدمة (${config.labelAr}): ${missingNames}`;
    statusMessageEn = `Missing critical placeholders for ${config.label}: ${missingNames}`;
  } else if (missingRecommended.length > 0) {
    status = "recommended_missing";
    const missingNames = missingRecommended.map((m) => m.tag).join("، ");
    statusMessageAr = `مقترح ذكي: يُنصح بإضافة ${missingNames} لزيادة سرعة التحويل لهذه الخدمة.`;
    statusMessageEn = `Auto-Suggest: Adding ${missingNames} will improve response rates for ${config.label}.`;
  }

  // Construct suggested natural closing phrase incorporating missing tags
  const allMissing = [...missingRequired, ...missingRecommended];
  let suggestedCompletionPhraseAr = "";
  if (allMissing.length > 0) {
    const parts: string[] = [];
    if (allMissing.some((m) => m.tag === "{company}")) {
      parts.push("في موقعكم بحي {company}");
    }
    if (allMissing.some((m) => m.tag === "{booking_time}")) {
      parts.push("في الموعد المناسب {booking_time}");
    }
    if (allMissing.some((m) => m.tag === "{pricing}")) {
      parts.push("بالسعر الحصري {pricing}");
    }
    if (allMissing.some((m) => m.tag === "{service_type}")) {
      parts.push("لجلسة {service_type}");
    }
    if (parts.length > 0) {
      suggestedCompletionPhraseAr = `يسعدنا تأكيد حجزكم ${parts.join(" ")}.`;
    }
  }

  return {
    serviceConfig: config,
    requiredPlaceholders,
    recommendedPlaceholders,
    optionalPlaceholders,
    missingRequired,
    missingRecommended,
    presentTags,
    completenessScore,
    status,
    statusMessageAr,
    statusMessageEn,
    suggestedCompletionPhraseAr
  };
}

/**
 * Automatically map lead product of interest or inquiry text to the best service archetype.
 */
export function detectServiceTypeFromLead(
  productOfInterest?: string,
  categoryHint?: string
): string {
  const combined = `${productOfInterest || ""} ${categoryHint || ""}`.toLowerCase();

  if (
    combined.includes("home") ||
    combined.includes("منزل") ||
    combined.includes("vip home") ||
    combined.includes("deep tissue") ||
    combined.includes("villa")
  ) {
    return "VIP_HOME";
  }

  if (
    combined.includes("corporate") ||
    combined.includes("office") ||
    combined.includes("شركات") ||
    combined.includes("مكتب") ||
    combined.includes("executive") ||
    combined.includes("business")
  ) {
    return "CORPORATE";
  }

  if (
    combined.includes("sport") ||
    combined.includes("رياض") ||
    combined.includes("muscle") ||
    combined.includes("recovery") ||
    combined.includes("stiff")
  ) {
    return "SPORTS";
  }

  if (
    combined.includes("stone") ||
    combined.includes("أحجار") ||
    combined.includes("ساخن") ||
    combined.includes("basalt")
  ) {
    return "HOT_STONE";
  }

  if (
    combined.includes("branch") ||
    combined.includes("spa") ||
    combined.includes("فرع") ||
    combined.includes("moroccan") ||
    combined.includes("swedish") ||
    combined.includes("yasmin") ||
    combined.includes("الياسمين")
  ) {
    return "IN_SPA";
  }

  return "GENERAL";
}
