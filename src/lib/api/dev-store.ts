import crypto from "node:crypto";
import type {
  AuthUser,
  ClientOnboardingRecord,
  EmailCampaignRecord,
  FinancialRecord,
  FinancialStatus,
  OnboardingInviteRecord,
  OnboardingStatus,
  SubscriberRecord,
} from "./types";

export const DEV_ADMIN_EMAIL = "admin@0906tech.com";
export const DEV_ADMIN_PASSWORD = "ChangeMeInProduction123!";
export const DEV_ACCESS_TOKEN = "dev-preview-access-token";
export const DEV_REFRESH_TOKEN = "dev-preview-refresh-token";

export const DEV_ADMIN_USER: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: DEV_ADMIN_EMAIL,
  full_name: "0906 Admin",
  role: "admin",
  is_active: true,
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

interface DevStoreState {
  onboardings: ClientOnboardingRecord[];
  invites: OnboardingInviteRecord[];
  campaigns: EmailCampaignRecord[];
  subscribers: SubscriberRecord[];
  financials: FinancialRecord[];
}

const globalForDev = globalThis as unknown as { __0906DevStore?: DevStoreState };

function getStore(): DevStoreState {
  if (!globalForDev.__0906DevStore) {
    globalForDev.__0906DevStore = {
      onboardings: [
        {
          id: "10000000-0000-0000-0000-000000000001",
          company_name: "Dexta Africa",
          industry: "Real Estate",
          contact_name: "Dexta Operations",
          contact_email: "partners@dextaafrica.com",
          project_scope: [
            "Company Website & Portal",
            "Email Marketing & CRM",
            "Workflow Automation",
          ],
          goals:
            "Real estate website redesign, email marketing integration, and client communication portals.",
          timeline: "Active Retainer",
          budget_tier: "Full Digital Transformation",
          marketing_opt_in: true,
          status: "active",
          created_at: "2026-10-12T09:00:00Z",
          updated_at: "2026-12-01T10:00:00Z",
        },
        {
          id: "10000000-0000-0000-0000-000000000002",
          company_name: "ClaudyGod Music & Ministry",
          industry: "Media & Ministry",
          contact_name: "Ministry Media Desk",
          contact_email: "media@claudygod.org",
          project_scope: ["Company Website & Portal", "Mobile Application"],
          goals:
            "Official web platform, dedicated mobile app, and expanded global digital visibility.",
          timeline: "Completed & Care",
          budget_tier: "Growth Platform",
          marketing_opt_in: true,
          status: "completed",
          created_at: "2026-09-18T11:30:00Z",
          updated_at: "2026-11-28T15:00:00Z",
        },
        {
          id: "10000000-0000-0000-0000-000000000003",
          company_name: "Wisdom Church",
          industry: "Faith & Community",
          contact_name: "Church Communications",
          contact_email: "comms@wisdomchurch.org",
          project_scope: ["Company Website & Portal", "Email Marketing & CRM"],
          goals:
            "Digital presence, member engagement channels, and online communication systems.",
          timeline: "Active Support",
          budget_tier: "Growth Platform",
          marketing_opt_in: true,
          status: "active",
          created_at: "2026-11-04T08:45:00Z",
          updated_at: "2026-12-05T14:20:00Z",
        },
        {
          id: "10000000-0000-0000-0000-000000000004",
          company_name: "MERP Services",
          industry: "Corporate Training",
          contact_name: "MERP Training Team",
          contact_email: "training@merpservices.com",
          project_scope: ["E-Learning Platform", "Workflow Automation"],
          goals:
            "Custom E-Learning Portal built for structured online training and learner delivery.",
          timeline: "Target Date: 2026-12-28",
          budget_tier: "Full Digital Transformation",
          marketing_opt_in: true,
          status: "active",
          created_at: "2026-11-20T10:15:00Z",
          updated_at: "2026-12-10T09:00:00Z",
        },
      ],
      invites: [],
      campaigns: [
        {
          id: "20000000-0000-0000-0000-000000000001",
          subject: "Q4 Client Platform & Reliability Briefing",
          audience_segment: "enterprise",
          headline: "Keeping your digital operations fast and dependable",
          body_html:
            "Quarterly check-in on uptime, security updates, and upcoming portal enhancements.",
          recipient_count: 4,
          status: "sent",
          sent_by: DEV_ADMIN_USER.id,
          sent_at: "2026-12-01T09:30:00Z",
          created_at: "2026-12-01T09:30:00Z",
        },
      ],
      subscribers: [
        {
          id: "30000000-0000-0000-0000-000000000001",
          email: "partners@dextaafrica.com",
          subscriber_type: "enterprise",
          status: "active",
          created_at: "2026-10-12T09:00:00Z",
          updated_at: "2026-10-12T09:00:00Z",
        },
        {
          id: "30000000-0000-0000-0000-000000000002",
          email: "media@claudygod.org",
          subscriber_type: "enterprise",
          status: "active",
          created_at: "2026-09-18T11:30:00Z",
          updated_at: "2026-09-18T11:30:00Z",
        },
        {
          id: "30000000-0000-0000-0000-000000000003",
          email: "comms@wisdomchurch.org",
          subscriber_type: "enterprise",
          status: "active",
          created_at: "2026-11-04T08:45:00Z",
          updated_at: "2026-11-04T08:45:00Z",
        },
        {
          id: "30000000-0000-0000-0000-000000000004",
          email: "training@merpservices.com",
          subscriber_type: "enterprise",
          status: "active",
          created_at: "2026-11-20T10:15:00Z",
          updated_at: "2026-11-20T10:15:00Z",
        },
      ],
      financials: [
        {
          id: "40000000-0000-0000-0000-000000000001",
          invoice_number: "INV-0906-101",
          client_name: "Dexta Africa",
          description: "Website Redesign, Client Portal & Email Marketing Setup",
          currency: "NGN",
          amount_cents: 250000000,
          status: "paid",
          due_date: "2026-11-15",
          paid_at: "2026-11-12T14:00:00Z",
          created_at: "2026-10-28T09:00:00Z",
          updated_at: "2026-11-12T14:00:00Z",
        },
        {
          id: "40000000-0000-0000-0000-000000000002",
          invoice_number: "INV-0906-102",
          client_name: "ClaudyGod Music & Ministry",
          description: "Official Web Platform & Mobile App Delivery",
          currency: "NGN",
          amount_cents: 320000000,
          status: "paid",
          due_date: "2026-11-30",
          paid_at: "2026-11-26T16:30:00Z",
          created_at: "2026-11-05T10:00:00Z",
          updated_at: "2026-11-26T16:30:00Z",
        },
        {
          id: "40000000-0000-0000-0000-000000000003",
          invoice_number: "INV-0906-103",
          client_name: "Wisdom Church",
          description: "Digital Presence & Member Engagement Systems",
          currency: "NGN",
          amount_cents: 145000000,
          status: "paid",
          due_date: "2026-12-05",
          paid_at: "2026-12-03T11:20:00Z",
          created_at: "2026-11-18T12:00:00Z",
          updated_at: "2026-12-03T11:20:00Z",
        },
        {
          id: "40000000-0000-0000-0000-000000000004",
          invoice_number: "INV-0906-104",
          client_name: "MERP Services",
          description: "Custom E-Learning Portal — Milestone 2 Delivery",
          currency: "NGN",
          amount_cents: 185000000,
          status: "pending",
          due_date: "2026-12-22",
          paid_at: null,
          created_at: "2026-12-06T09:00:00Z",
          updated_at: "2026-12-06T09:00:00Z",
        },
      ],
    };
  }
  return globalForDev.__0906DevStore;
}

export function isDevPreviewAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function devListOnboardings(status?: string): ClientOnboardingRecord[] {
  const { onboardings } = getStore();
  if (!status) return onboardings;
  return onboardings.filter((item) => item.status === status);
}

export function devCreateOnboarding(
  input: Omit<
    ClientOnboardingRecord,
    "id" | "status" | "created_at" | "updated_at"
  >
): ClientOnboardingRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const record: ClientOnboardingRecord = {
    ...input,
    id: crypto.randomUUID(),
    status: "pending",
    created_at: now,
    updated_at: now,
  };
  store.onboardings.unshift(record);

  if (record.invite_token) {
    const inv = store.invites.find((i) => i.token === record.invite_token);
    if (inv && !inv.used_at) {
      inv.used_at = now;
    }
  }

  if (record.marketing_opt_in) {
    const email = record.contact_email.toLowerCase();
    const existing = store.subscribers.find((s) => s.email === email);
    if (!existing) {
      store.subscribers.unshift({
        id: crypto.randomUUID(),
        email,
        subscriber_type: "enterprise",
        status: "active",
        created_at: now,
        updated_at: now,
      });
    }
  }

  return record;
}

export function devUpdateOnboardingStatus(
  id: string,
  status: OnboardingStatus
): ClientOnboardingRecord | null {
  const store = getStore();
  const found = store.onboardings.find((item) => item.id === id);
  if (!found) return null;
  found.status = status;
  found.updated_at = new Date().toISOString();
  return found;
}

export function devCreateInvite(input: {
  company_name?: string;
  contact_email?: string;
  preset_scope?: string[];
  notes?: string;
  expires_days?: number;
}): OnboardingInviteRecord {
  const store = getStore();
  const now = new Date();
  const expires = new Date(
    now.getTime() + (input.expires_days || 14) * 24 * 60 * 60 * 1000
  );
  const inv: OnboardingInviteRecord = {
    id: crypto.randomUUID(),
    token: crypto.randomBytes(18).toString("base64url"),
    company_name: input.company_name?.trim() || "",
    contact_email: input.contact_email?.trim().toLowerCase() || "",
    preset_scope: input.preset_scope ?? [],
    notes: input.notes?.trim() || "",
    expires_at: expires.toISOString(),
    used_at: null,
    created_by: DEV_ADMIN_USER.id,
    created_at: now.toISOString(),
  };
  store.invites.unshift(inv);
  return inv;
}

export function devListInvites(): OnboardingInviteRecord[] {
  return getStore().invites;
}

export function devResolveInvite(token: string): OnboardingInviteRecord | null {
  const inv = getStore().invites.find((i) => i.token === token);
  if (!inv) return null;
  if (new Date(inv.expires_at).getTime() < Date.now()) return null;
  return inv;
}

export function devSendCampaign(input: {
  subject: string;
  audience_segment: string;
  headline: string;
  body: string;
  cta_label?: string;
  cta_url?: string;
}): EmailCampaignRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const emails = new Set<string>();

  for (const sub of store.subscribers) {
    if (
      sub.status === "active" &&
      (input.audience_segment === "all" ||
        sub.subscriber_type === input.audience_segment)
    ) {
      emails.add(sub.email.toLowerCase());
    }
  }
  for (const ob of store.onboardings) {
    if (
      ob.marketing_opt_in &&
      (input.audience_segment === "all" ||
        input.audience_segment === "enterprise")
    ) {
      emails.add(ob.contact_email.toLowerCase());
    }
  }

  const campaign: EmailCampaignRecord = {
    id: crypto.randomUUID(),
    subject: input.subject,
    audience_segment: input.audience_segment,
    headline: input.headline,
    body_html: input.body,
    cta_label: input.cta_label || "",
    cta_url: input.cta_url || "",
    recipient_count: emails.size,
    status: "sent",
    sent_by: DEV_ADMIN_USER.id,
    sent_at: now,
    created_at: now,
  };
  store.campaigns.unshift(campaign);
  return campaign;
}

export function devListCampaigns(): EmailCampaignRecord[] {
  return getStore().campaigns;
}

export function devListSubscribers(): SubscriberRecord[] {
  return getStore().subscribers;
}

export function devListFinancials(status?: string): FinancialRecord[] {
  const { financials } = getStore();
  if (!status) return financials;
  return financials.filter((f) => f.status === status);
}

export function devCreateFinancial(input: {
  client_name: string;
  description: string;
  currency: "NGN" | "USD" | "GBP" | "EUR";
  amount_cents: number;
  status: FinancialStatus;
  due_date: string;
}): FinancialRecord {
  const store = getStore();
  const now = new Date().toISOString();
  const rec: FinancialRecord = {
    id: crypto.randomUUID(),
    invoice_number: `INV-0906-${101 + store.financials.length}`,
    client_name: input.client_name,
    description: input.description,
    currency: input.currency,
    amount_cents: input.amount_cents,
    status: input.status,
    due_date: input.due_date,
    paid_at: input.status === "paid" ? now : null,
    created_at: now,
    updated_at: now,
  };
  store.financials.unshift(rec);
  return rec;
}

export function devUpdateFinancialStatus(
  id: string,
  status: FinancialStatus
): FinancialRecord | null {
  const store = getStore();
  const found = store.financials.find((item) => item.id === id);
  if (!found) return null;
  found.status = status;
  found.paid_at = status === "paid" ? new Date().toISOString() : null;
  found.updated_at = new Date().toISOString();
  return found;
}
