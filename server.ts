import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini SDK with process.env.GEMINI_API_KEY
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY is not defined. CRM Agent will operate in premium simulation mode.");
}

// Endpoint 1: Draft custom personalized WhatsApp messages
app.post("/api/generate-message-draft", async (req, res) => {
  try {
    const { leadName, company, industry, product, notes, tone = "professional" } = req.body;

    if (!leadName) {
      return res.status(400).json({ error: "Missing required parameter: leadName" });
    }

    if (!ai) {
      // Simulate high-quality, personalized copywriting when API Key is missing
      const simulatedDrafts: Record<string, string> = {
        professional: `Hi ${leadName}, this is Marcus from Aether CRM. I was reviewing your interest in our ${product || "Solutions"} for ${company || "your business"}. Given your focus on ${industry || "optimizing workflows"}, I wondered if you would be open to a quick 5-minute showcase of how we automate customer messages? Let me know!`,
        friendly: `Hey ${leadName}! 😊 Marcus here from the Aether team. Hope things are going great at ${company || "your company"}! I was thinking about your interest in ${product || "our services"} and had a quick idea on how to boost your ${industry || "operations"} engagement. Do you have a few minutes for a quick chat this week?`,
        urgent: `Hi ${leadName}, just following up on your demo request for ${product || "our CRM tools"}. We have a couple of free onboarding slots open for ${industry || "SaaS"} firms this week. Would you like to secure your slot today?`
      };
      const draft = simulatedDrafts[tone] || simulatedDrafts.professional;
      return res.json({ draft });
    }

    const systemPrompt = `You are an elite sales copywriting and WhatsApp engagement agent.
Create a highly personalized, high-conversion WhatsApp message for the following lead:
- Lead Name: ${leadName}
- Company: ${company || "N/A"}
- Industry: ${industry || "N/A"}
- Product of Interest: ${product || "N/A"}
- Core Notes / Pain Points: ${notes || "N/A"}
- Tone: ${tone}

Rules:
1. Keep the message concise (maximum 3 sentences) suitable for a WhatsApp chat.
2. Personalize it specifically using their industry, product of interest, and note details.
3. Include subtle emojis to keep it engaging and friendly (but not overloaded).
4. End with a clear call-to-action (e.g., asking for a 5-minute chat, a demo, or sharing a sample tracking sheet).
5. Output ONLY the drafted message. Do not include any greeting tags, intro text, or explanation.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
    });

    const draft = response.text?.trim() || "";
    return res.json({ draft });

  } catch (error: any) {
    console.error("Failed to generate draft:", error);
    return res.status(500).json({ error: "Failed to generate AI message draft", details: error.message });
  }
});

// Endpoint 1.5: Real-time lead qualification & BANT analysis
app.post("/api/qualify-lead", async (req, res) => {
  try {
    const { leadName, company, industry, product, notes, chatHistory = [] } = req.body;

    if (!leadName) {
      return res.status(400).json({ error: "Missing required parameter: leadName" });
    }

    if (!ai) {
      // High-fidelity fallback qualification generator
      const chatCount = chatHistory.length;
      const notesLower = (notes || "").toLowerCase();
      
      let status: "Qualified" | "Warm Opportunity" | "Nurturing" | "Unqualified" = "Nurturing";
      let score = 50;
      let budget = "Undefined. Budget has not been explicitly mentioned in the chat yet.";
      let authority = "Individual Contributor. Seeking to map organizational chart.";
      let need = `Looking to evaluate how ${product || "our platform"} fits into their current workflows.`;
      let timeline = "Undetermined. Seeking to establish procurement bounds.";
      
      // Heuristics for simulation
      if (notesLower.includes("pricing") || notesLower.includes("pricing breakdown") || notesLower.includes("agent") || chatCount >= 3) {
        status = "Qualified";
        score = 85 + Math.floor(Math.random() * 10);
        budget = `Estimated budget identified. Indicated standard SaaS subscription potential for ${company || "their team"}.`;
        authority = "Decision maker identified. Co-founder or director has direct buying authorization.";
        need = `Urgent operational requirement for ${product || "automation solutions"} to handle customer communication issues.`;
        timeline = "Rapid procurement (Within 10-14 days).";
      } else if (chatCount >= 2 || notesLower.includes("sheet") || notesLower.includes("demo")) {
        status = "Warm Opportunity";
        score = 70 + Math.floor(Math.random() * 12);
        budget = "Mid-tier potential. Interested in standard bulk packing limits.";
        authority = "Operational leader or primary influencer interested in configuring templates.";
        need = `Integrate ${product || "the tool"} into Google Sheets or daily operations to streamline customer interactions.`;
        timeline = "Short-term timeline (Next 30 days).";
      } else if (notesLower.includes("compliance") || notesLower.includes("security")) {
        status = "Nurturing";
        score = 45 + Math.floor(Math.random() * 10);
        budget = "Enterprise level budget potential but requires deep validation.";
        authority = "Partner or compliance contact conducting early research.";
        need = "Deep compliance, SSL messaging logs, or regulatory alignment checks.";
        timeline = "Long-term (Evaluating standards over next 2-3 months).";
      }

      const summary = `${leadName} from ${company || "their firm"} shows ${status.toLowerCase()} characteristics. ${
        status === "Qualified" 
          ? "High active involvement, explicit pain points, and commercial setup questions make them a premium priority." 
          : "Early stage qualification. Focus on building trust and sharing templates before driving aggressive pricing."
      }`;

      const nextSteps = status === "Qualified"
        ? [
            `Present formal commercial proposal for ${product || "our solution"}`,
            `Schedule 15-minute dedicated onboarding call with ${leadName}`,
            `Configure custom WhatsApp routing dashboard preview`
          ]
        : [
            `Send educational resources and PDF product brochures`,
            `Follow up with a warm check-in next week`,
            `Confirm client has successfully completed WhatsApp opt-in`
          ];

      return res.json({
        status,
        score,
        budget,
        authority,
        need,
        timeline,
        summary,
        nextSteps
      });
    }

    const systemPrompt = `You are an Elite AI Sales Intelligence Agent.
Analyze the following CRM lead profile and their live WhatsApp chat history to qualify them according to standard BANT (Budget, Authority, Need, Timeline) framework and purchase intent metrics.

Lead Information:
- Name: ${leadName}
- Company: ${company || "N/A"}
- Industry: ${industry || "N/A"}
- Product of Interest: ${product || "N/A"}
- Notes & Context: ${notes || "N/A"}

WhatsApp Chat History:
${JSON.stringify(chatHistory)}

Evaluate the following metrics precisely:
1. "status": Determine qualification status. Select exactly one of: "Qualified", "Warm Opportunity", "Nurturing", "Unqualified".
2. "score": Purchase intent qualification score from 0 to 100.
3. "budget": Current status or estimation of their budget based on messages and notes. Be specific to their business details if mentioned.
4. "authority": Buyer's decision-making power (Decision Maker, Influencer, Gatekeeper, etc.)
5. "need": Clear buyer pain points or requirements identified.
6. "timeline": Estimated procurement schedule or purchase timeline.
7. "summary": A concise, highly polished 2-sentence summary outlining their purchase intent, interest level, and business fit.
8. "nextSteps": A list of exactly 3 concrete, actionable next steps for the sales agent to close or nurture this lead.

You MUST respond strictly in valid JSON matching the schema below. Output ONLY raw JSON, no markdown formatting.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, description: "Must be: Qualified, Warm Opportunity, Nurturing, or Unqualified" },
            score: { type: Type.INTEGER, description: "Qualification score 0-100" },
            budget: { type: Type.STRING },
            authority: { type: Type.STRING },
            need: { type: Type.STRING },
            timeline: { type: Type.STRING },
            summary: { type: Type.STRING },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["status", "score", "budget", "authority", "need", "timeline", "summary", "nextSteps"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Real-time Lead Qualification Error:", error);
    return res.status(500).json({ error: "Failed to qualify CRM lead", details: error.message });
  }
});

// Endpoint 2: Autonomous lead scanner & bulk recommendations
app.post("/api/analyze-crm-leads", async (req, res) => {
  try {
    const { leads } = req.body;

    if (!leads || !Array.isArray(leads)) {
      return res.status(400).json({ error: "Missing or invalid leads array." });
    }

    if (!ai) {
      // Premium simulation fallback with rich lead insights
      const simulatedRecommendations = leads.map((lead: any) => {
        let action = "Regular Nurture";
        let scoreChange = -5;
        let suggestion = `Hi ${lead.name}, checking in to see how you are doing!`;

        if (lead.status === "New") {
          action = "Immediate Warm Welcome";
          scoreChange = +25;
          suggestion = `Hello ${lead.name}! Welcome to Aether CRM. I noticed your interest in our ${lead.productOfInterest}. Would you like to get a complimentary setup sheet to begin?`;
        } else if (lead.status === "Negotiation" && lead.pendingFollowUp) {
          action = "Strategic Negotiation Follow-Up";
          scoreChange = +15;
          suggestion = `Hi ${lead.name}, I've finalized our custom deployment plan for ${lead.company}. Are you free for a quick call at 2 PM to walk through the details?`;
        } else if (lead.status === "Contacted" && !lead.optIn) {
          action = "SMS Opt-In Re-engagement";
          scoreChange = +10;
          suggestion = `Hello ${lead.name}, to help unlock the full power of WhatsApp catalog alerts for your team, could you confirm your subscription by replying YES?`;
        }

        return {
          leadId: lead.id,
          suggestedAction: action,
          engagementScoreDelta: scoreChange,
          messageDraft: suggestion,
          reason: `Stochastic analysis identifies ${lead.name} as a prime candidate for ${action} based on inactive status in stage '${lead.status}'.`
        };
      });

      return res.json({ recommendations: simulatedRecommendations });
    }

    const systemPrompt = `You are an Autonomous CRM Sales Intelligence Agent.
Analyze the following list of active sales leads and determine the optimal personalized follow-up strategy for each lead.

Leads Data:
${JSON.stringify(leads)}

For each lead, perform a deep analysis of:
1. Their sales status (New, Contacted, Proposal, Negotiation)
2. Their engagement score and last conversation history
3. Any specific pain points in their notes (notes field)

You MUST respond strictly in valid JSON matching the schema below. Output ONLY raw JSON, no markdown formatting.

Expected JSON Schema:
{
  "recommendations": [
    {
      "leadId": "string (the exact ID of the lead)",
      "suggestedAction": "string (clear action name, e.g. 'Enterprise Quote Follow-Up')",
      "engagementScoreDelta": "number (predicted change in engagement score from -20 to +40)",
      "messageDraft": "string (a complete, ready-to-send, highly personalized 2-sentence WhatsApp message tailored to this lead)",
      "reason": "string (brief explanation of why this follow-up is recommended)"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  leadId: { type: Type.STRING },
                  suggestedAction: { type: Type.STRING },
                  engagementScoreDelta: { type: Type.INTEGER },
                  messageDraft: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["leadId", "suggestedAction", "engagementScoreDelta", "messageDraft", "reason"]
              }
            }
          },
          required: ["recommendations"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Autonomous CRM Lead Scanner Error:", error);
    return res.status(500).json({ error: "Failed to scan CRM leads", details: error.message });
  }
});

// Endpoint 3: AI Social Media Post & Campaign Copy Generator
app.post("/api/generate-social-post", async (req, res) => {
  try {
    const { platform = "Instagram", theme = "VIP Luxury Home Massage", offer = "20% off First Booking", audience = "Executives & Athletes in Riyadh", language = "Arabic & English" } = req.body;

    if (!ai) {
      // High-quality bilingual simulation
      const fallbackPost = {
        title: `✨ تجربة الاسترخاء الفاخرة تصلك أينما كنت في الرياض`,
        caption: `جدد طاقتك وتخلص من إجهاد العمل مع جلسات المساج السويدي والمساج العميق (Deep Tissue) الفاخرة للرجال في الرياض 🇸🇦💆‍♂️\n\nخدمة منزلية VIP مع أخصائيين معتمدين وأسرّة مساج معقمة وزيوت طبيعية 100%.\n\n🎁 عرض حصري: احجز جلستك الأولى اليوم واحصل على خصم 20% + ترقية مجانية لزيوت اللافندر العضوية!\n\n📲 تواصل معنا مباشرة عبر الواتساب لتأكيد موعدك الليلة.`,
        hashtags: ["#مساج_الرياض", "#مساج_منزلي_الرياض", "#مساج_رجالي_الرياض", "#استرخاء_الرياض", "#RiyadhMassage", "#RiyadhWellness"],
        ctaText: "احجز عبر الواتساب الآن 💬",
        suggestedVisual: "Luxury massage setup with warm candlelight, organic oils, and elegant dark towels in a modern Riyadh penthouse."
      };
      return res.json(fallbackPost);
    }

    const systemPrompt = `You are an Elite Social Media Marketer & Copywriter specializing in luxury men's wellness, home spa, and massage services in Riyadh, Saudi Arabia.
Create a high-converting, premium social media post tailored for:
- Platform: ${platform}
- Service Theme: ${theme}
- Special Offer / Hook: ${offer}
- Target Audience: ${audience}
- Language: ${language}

Requirements:
1. Tone must be sophisticated, respectful, VIP luxury, appealing to Riyadh professionals and athletes.
2. Include a compelling Arabic hook and body, rich emoji accents, and clear WhatsApp booking call-to-action.
3. Provide 5-8 trending Riyadh and wellness hashtags.
4. Provide a suggested visual direction for the media asset.

Respond strictly in valid JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            caption: { type: Type.STRING },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            ctaText: { type: Type.STRING },
            suggestedVisual: { type: Type.STRING }
          },
          required: ["title", "caption", "hashtags", "ctaText", "suggestedVisual"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Social Media Post Generator Error:", error);
    return res.status(500).json({ error: "Failed to generate social media post", details: error.message });
  }
});

// Endpoint 4: AI Instant Social DM / Comment Auto-Reply Drafter
app.post("/api/generate-social-reply", async (req, res) => {
  try {
    const { platform = "Instagram", inquiryText, clientName = "Customer" } = req.body;

    if (!inquiryText) {
      return res.status(400).json({ error: "Missing inquiryText" });
    }

    if (!ai) {
      const fallbackReply = `أهلاً بك أستاذ ${clientName}! يسعدنا خدمتك في الرياض 🌿 متوفر لدينا جلسات مساج سويدي وعلاجي منزلي وبفروعنا مع أخصائيين مرخصين. تواصل معنا على الواتساب على الرابط في البايو أو أرسل رقمك وسنتواصل معك فوراً لتأكيد الحجز! ✨`;
      return res.json({ reply: fallbackReply });
    }

    const systemPrompt = `You are a friendly, hyper-responsive Social Media Community & Sales Manager for a luxury Men's Massage & Wellness brand in Riyadh.
Draft an instant, polite, and persuasive response to this social media inquiry on ${platform}:
- Customer Name: ${clientName}
- Customer Message/Comment: "${inquiryText}"

Goal: Answer their question warmly, highlight luxury standards (certified masseurs, organic oils), and seamlessly guide them to confirm their booking or continue via WhatsApp.
Keep it under 3 sentences. Output strictly JSON with key "reply".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING }
          },
          required: ["reply"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Social Reply Generator Error:", error);
    return res.status(500).json({ error: "Failed to generate social reply", details: error.message });
  }
});

// Antigravity Game HTML endpoint
app.get("/antigravity_game.html", (req, res) => {
  res.sendFile(path.join(process.cwd(), "antigravity_game.html"));
});
app.get("/antigravity", (req, res) => {
  res.sendFile(path.join(process.cwd(), "antigravity_game.html"));
});

// Start dev or production server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static production files from: ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aether CRM Agent Server running on port ${PORT}`);
  });
}

startServer();
