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
    q.includes("e-commerce") ||
    q.includes("ecommerce") ||
    q.includes("store") ||
    q.includes("shop") ||
    q.includes("marketplace") ||
    q.includes("checkout")
  ) {
    return {
      body: "We build custom e-commerce platforms with product catalogs, inventory & order management, and secure payment integrations (Paystack, Flutterwave, Stripe). Would you like to share what you're selling and whether you also need a mobile app or delivery tracking?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("mobile") ||
    q.includes("ios") ||
    q.includes("android") ||
    q.includes("app")
  ) {
    return {
      body: "We develop standalone iOS & Android mobile apps—or connect them seamlessly to your existing website or backend—with full App Store and Google Play deployment. What core features does your mobile app need?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("e-learning") ||
    q.includes("elearning") ||
    q.includes("lms") ||
    q.includes("course") ||
    q.includes("portal") ||
    q.includes("dashboard")
  ) {
    return {
      body: "We build custom client and e-learning portals with structured learner onboarding, course delivery, and member management. Are you looking to launch a new portal or upgrade an existing system?",
      suggestEscalation: true,
    };
  }
  if (q.includes("web") || q.includes("site") || q.includes("redesign")) {
    return {
      body: "We design and engineer fast, mobile-ready company websites and web applications tailored for credibility and conversion, with 100% client ownership. Are you building from scratch or redesigning an existing site?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("automat") ||
    q.includes("workflow") ||
    q.includes("crm") ||
    q.includes("email") ||
    q.includes("marketing")
  ) {
    return {
      body: "We connect your internal tools, automate client follow-ups and reporting, and integrate structured email marketing workflows. Which manual processes are slowing your team down most right now?",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("quote") ||
    q.includes("budget") ||
    q.includes("timeline") ||
    q.includes("how long")
  ) {
    return {
      body: "Every engagement begins with a focused discovery call to align on scope, after which we provide a clear milestone plan and tailored proposal. Connect with our team below whenever you're ready to schedule.",
      suggestEscalation: true,
    };
  }
  if (
    q.includes("human") ||
    q.includes("agent") ||
    q.includes("support") ||
    q.includes("talk") ||
    q.includes("live") ||
    q.includes("speak")
  ) {
    return {
      body: "We'd be glad to connect you directly with our team. Use the option below to start a live conversation or continue on WhatsApp.",
      suggestEscalation: true,
    };
  }
  return {
    body: "Thanks for reaching out to 0906 Technologies. Tell us a bit about what your organization wants to build or improve, and our team can guide you on the right approach.",
    suggestEscalation: false,
  };
}
