export interface ChatMessage {
  id: string;
  sender: "lead" | "agent";
  text: string;
  timestamp: string;
  status: "sent" | "delivered" | "read";
}

export interface QualificationData {
  status: "Qualified" | "Warm Opportunity" | "Nurturing" | "Unqualified";
  score: number;
  budget: string;
  authority: string;
  need: string;
  timeline: string;
  summary: string;
  nextSteps: string[];
  lastAudited: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  industry: string;
  productOfInterest: string;
  status: "New" | "Contacted" | "Proposal" | "Negotiation" | "Closed Won" | "Closed Lost";
  engagementScore: number; // 0 - 100
  optIn: boolean;
  lastContacted: string;
  notes: string;
  chatHistory: ChatMessage[];
  pendingFollowUp?: boolean;
  followUpReason?: string;
  suggestedFollowUpMsg?: string;
  qualification?: QualificationData;
}

export interface Campaign {
  id: string;
  name: string;
  date: string;
  targetGroup: string;
  status: "draft" | "sending" | "completed";
  totalRecipients: number;
  sentCount: number;
  openCount: number;
  replyCount: number;
  templateText: string;
  recipients: CampaignRecipient[];
}

export interface CampaignRecipient {
  name: string;
  phone: string;
  industry: string;
  product: string;
  personalizedMessage: string;
  status: "pending" | "sent" | "delivered" | "read" | "replied";
  replyText?: string;
}

export interface AgentLog {
  id: string;
  timestamp: string;
  level: "info" | "success" | "warning";
  category: "lead_scan" | "draft" | "followup" | "broadcast";
  message: string;
}

export interface WhatsAppTemplate {
  id: string;
  title: string;
  category: "Booking" | "Pricing" | "Location" | "Follow-up" | "VIP Home Service" | "General";
  targetServiceType?: string;
  text: string;
  isFavorite: boolean;
  usageCount: number;
  lastUsed?: string;
}

export interface FollowUpAppointment {
  id: string;
  leadId: string;
  leadName: string;
  leadPhone: string;
  title: string;
  serviceType: string;
  appointmentType: "home_service" | "in_person" | "whatsapp_call" | "phone_followup";
  status: "scheduled" | "confirmed" | "completed" | "rescheduled" | "cancelled";
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMinutes: number;
  location: string;
  therapistOrRep: string;
  notes: string;
  reminderSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SocialPlatform = "Snapchat" | "Instagram" | "TikTok" | "X" | "Facebook" | "GoogleMaps" | "WhatsApp";

export interface SocialAccount {
  id: string;
  platform: SocialPlatform;
  handle: string;
  accountName: string;
  status: "connected" | "disconnected" | "syncing" | "error";
  followersCount: string;
  unreadCount: number;
  lastSynced: string;
  webhookActive: boolean;
  adAccountId?: string;
  authType: "OAuth 2.0" | "Meta Graph API" | "TikTok Business API" | "Snapchat Marketing API" | "X v2 API";
}

export interface SocialInquiry {
  id: string;
  platform: SocialPlatform;
  type: "dm" | "lead_ad_form" | "comment" | "story_reply" | "profile_cta";
  clientName: string;
  handle: string;
  phone: string;
  email?: string;
  text: string;
  timestamp: string;
  avatarColor: string;
  mined: boolean;
  sentiment: "urgent" | "positive" | "question" | "commercial";
  adCampaign?: string;
  rawBant: {
    status: "Qualified" | "Warm Opportunity" | "Nurturing" | "Unqualified";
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

export interface SocialPost {
  id: string;
  platforms: SocialPlatform[];
  title: string;
  content: string;
  hashtags: string[];
  mediaType: "image" | "video" | "story" | "carousel";
  mediaUrl?: string;
  status: "draft" | "scheduled" | "published";
  scheduledTime?: string;
  publishedTime?: string;
  targetCity: string;
  impressions: number;
  clicks: number;
  leadsGenerated: number;
}

export interface SocialAnalyticsMetric {
  platform: SocialPlatform;
  spendSAR: number;
  impressions: number;
  clicks: number;
  leadsMined: number;
  cplSAR: number;
  conversionsToWhatsApp: number;
  revenueSAR: number;
}
