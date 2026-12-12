import crypto from "node:crypto";
import type {
  AuthUser,
  ClientOnboardingRecord,
  EmailCampaignRecord,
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
}

const globalForDev = globalThis as unknown as { __0906DevStore?: DevStoreState };

function getStore(): DevStoreState {
  if (!globalForDev.__0906DevStore) {
    globalForDev.__0906DevStore = {
      onboardings: [],
      invites: [],
      campaigns: [],
      subscribers: [],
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
  input: Omit<ClientOnboardingRecord, "id" | "status" | "created_at" | "updated_at">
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
