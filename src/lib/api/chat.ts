export type ChatChannel = "web" | "whatsapp";
export type ChatStatus = "bot" | "open" | "assigned" | "resolved";
export type ChatSenderType = "visitor" | "bot" | "agent" | "system";

export interface ChatConversation {
  id: string;
  visitor_token?: string;
  channel: ChatChannel;
  whatsapp_wa_id?: string;
  visitor_name: string;
  visitor_email: string;
  visitor_phone: string;
  company_name: string;
  topic: string;
  status: ChatStatus;
  assigned_admin_id?: string | null;
  last_message_at: string;
  created_at: string;
  updated_at: string;
  last_message?: string;
  message_count?: number;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_type: ChatSenderType;
  sender_name: string;
  body: string;
  external_message_id?: string;
  metadata?: {
    suggest_escalation?: boolean;
  };
  created_at: string;
}

export interface ChatThreadDetail {
  conversation: ChatConversation;
  messages: ChatMessage[];
}

export function generateLocalConciergeReply(input: string): {
  body: string;
  suggestEscalation: boolean;
} {
  const q = input.toLowerCase().trim();
  if (
    q.includes("mobile") ||
    q.includes("ios") ||
    q.includes("android") ||
    q.includes("app")
  ) {
    return {
      body: "We build standalone iOS & Android apps (or connect them directly to your existing website/CRM) with App Store & Google Play publishing. Would you like to share your email or WhatsApp so our team can scope this with you?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("web") ||
    q.includes("portal") ||
    q.includes("e-learning") ||
    q.includes("website")
  ) {
    return {
      body: "We design and build fast company websites, customer portals, and custom e-learning platforms with 100% client ownership. Click 'Connect to Live Agent' below if you'd like a walkthrough or quote.",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("automat") ||
    q.includes("workflow") ||
    q.includes("email") ||
    q.includes("marketing")
  ) {
    return {
      body: "We connect your business tools, automate customer follow-ups, and set up structured email marketing journeys. Shall I connect you to a specialist right now?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("quote") ||
    q.includes("timeline") ||
    q.includes("how long")
  ) {
    return {
      body: "Every engagement starts with a short discovery call, followed by a fixed milestone plan, timeline, and transparent quote upfront. Share your contact details via 'Connect to Live Agent' and we'll respond within one business day.",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("human") ||
    q.includes("agent") ||
    q.includes("support") ||
    q.includes("talk") ||
    q.includes("live")
  ) {
    return {
      body: "Of course! Click 'Connect to Live Agent' below (or 'Continue on WhatsApp') to reach our team directly.",
      suggestEscalation: true,
    };
  }
  return {
    body: "Thanks for reaching out to 0906 Technologies. Tell us a bit about what your organization wants to build or automate, or click 'Connect to Live Agent' below to speak with our team directly.",
    suggestEscalation: false,
  };
}
