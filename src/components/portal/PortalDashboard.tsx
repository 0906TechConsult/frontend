"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  applyThemePreference,
  getThemePreference,
  type ThemePreference,
} from "@/components/ui/ThemeToggle";
import type {
  AuditLogRecord,
  AuthUser,
  ClientOnboardingRecord,
  EmailCampaignRecord,
  FaqRecord,
  Inquiry,
  InquiryStatus,
  InquiryType,
  InquiryWithAttachments,
  OnboardingInviteRecord,
  OnboardingStatus,
  ProjectRecord,
  ServiceRecord,
  SubscriberRecord,
  UserRole,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";

type PortalTab =
  | "inquiries"
  | "onboarding"
  | "marketing"
  | "cms"
  | "users"
  | "audit"
  | "appearance";

const APPEARANCE_OPTIONS: {
  id: ThemePreference;
  label: string;
  description: string;
}[] = [
  {
    id: "light",
    label: "Light",
    description: "Crisp daylight workspace",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Midnight plum-slate",
  },
  {
    id: "system",
    label: "System",
    description: "Match device setting",
  },
];

async function adminApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const json = (await res.json()) as {
    ok?: boolean;
    data?: T;
    error?: string;
  };
  if (!res.ok || !json.ok) {
    throw new Error(json.error ?? `Request failed (${res.status})`);
  }
  return json.data as T;
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: "border-signal/40 bg-signal-soft text-signal",
  reviewing: "border-amber-400/40 bg-amber-500/10 text-amber-300",
  contacted: "border-emerald/40 bg-emerald/10 text-emerald",
  archived: "border-line bg-canvas text-light-muted",
};

export function PortalDashboard({ user }: { user: AuthUser }) {
  const router = useRouter();
  const isAdmin = user.role === "admin";

  const [tab, setTab] = useState<PortalTab>("inquiries");
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    getThemePreference()
  );

  // Inquiries state
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [selectedInquiry, setSelectedInquiry] =
    useState<InquiryWithAttachments | null>(null);
  const [loadingInquiries, setLoadingInquiries] = useState(true);

  // CMS state (admin)
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [newServiceTitle, setNewServiceTitle] = useState("");
  const [newServiceSlug, setNewServiceSlug] = useState("");
  const [newServiceSummary, setNewServiceSummary] = useState("");
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");

  // Users & Subscribers (admin)
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>("staff");

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // Client Onboarding & Invites (admin)
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [onboardingStatusFilter, setOnboardingStatusFilter] = useState("");
  const [selectedOnboarding, setSelectedOnboarding] =
    useState<ClientOnboardingRecord | null>(null);
  const [invites, setInvites] = useState<OnboardingInviteRecord[]>([]);
  const [inviteCompany, setInviteCompany] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteNotes, setInviteNotes] = useState("");
  const [copiedInviteToken, setCopiedInviteToken] = useState<string | null>(null);

  // Email Marketing (admin)
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [marketingSubscribers, setMarketingSubscribers] = useState<
    SubscriberRecord[]
  >([]);
  const [campaignSubject, setCampaignSubject] = useState("");
  const [campaignSegment, setCampaignSegment] = useState("all");
  const [campaignHeadline, setCampaignHeadline] = useState("");
  const [campaignBody, setCampaignBody] = useState("");
  const [campaignCtaLabel, setCampaignCtaLabel] = useState("");
  const [campaignCtaUrl, setCampaignCtaUrl] = useState("");
  const [sendingCampaign, setSendingCampaign] = useState(false);
  const [campaignNotice, setCampaignNotice] = useState<string | null>(null);

  const loadCms = useCallback(async () => {
    if (!isAdmin) return;
    setBannerError(null);
    try {
      const [svcRes, projRes, faqRes] = await Promise.all([
        adminApi<{ services: ServiceRecord[] }>("services"),
        adminApi<{ projects: ProjectRecord[] }>("projects"),
        adminApi<{ faqs: FaqRecord[] }>("faqs"),
      ]);
      setServices(svcRes.services ?? []);
      setProjects(projRes.projects ?? []);
      setFaqs(faqRes.faqs ?? []);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Failed to load CMS.");
    }
  }, [isAdmin]);

  const loadUsersAndSubscribers = useCallback(async () => {
    if (!isAdmin) return;
    setBannerError(null);
    try {
      const [uRes, sRes] = await Promise.all([
        adminApi<{ users: AuthUser[] }>("users"),
        adminApi<{ subscribers: SubscriberRecord[] }>("subscribers?limit=100"),
      ]);
      setUsers(uRes.users ?? []);
      setSubscribers(sRes.subscribers ?? []);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Failed to load users.");
    }
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    async function syncTab() {
      if (tab === "inquiries") {
        try {
          const params = new URLSearchParams();
          if (statusFilter) params.set("status", statusFilter);
          if (typeFilter) params.set("inquiry_type", typeFilter);
          params.set("limit", "50");
          const data = await adminApi<{ inquiries: Inquiry[] }>(
            `inquiries?${params.toString()}`
          );
          if (active) {
            setInquiries(data.inquiries ?? []);
            setLoadingInquiries(false);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error ? err.message : "Failed to load inquiries."
            );
            setLoadingInquiries(false);
          }
        }
      } else if (tab === "cms" && isAdmin) {
        try {
          const [svcRes, projRes, faqRes] = await Promise.all([
            adminApi<{ services: ServiceRecord[] }>("services"),
            adminApi<{ projects: ProjectRecord[] }>("projects"),
            adminApi<{ faqs: FaqRecord[] }>("faqs"),
          ]);
          if (active) {
            setServices(svcRes.services ?? []);
            setProjects(projRes.projects ?? []);
            setFaqs(faqRes.faqs ?? []);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error ? err.message : "Failed to load CMS."
            );
          }
        }
      } else if (tab === "users" && isAdmin) {
        try {
          const [uRes, sRes] = await Promise.all([
            adminApi<{ users: AuthUser[] }>("users"),
            adminApi<{ subscribers: SubscriberRecord[] }>(
              "subscribers?limit=100"
            ),
          ]);
          if (active) {
            setUsers(uRes.users ?? []);
            setSubscribers(sRes.subscribers ?? []);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error ? err.message : "Failed to load users."
            );
          }
        }
      } else if (tab === "onboarding" && isAdmin) {
        try {
          const params = new URLSearchParams();
          if (onboardingStatusFilter) {
            params.set("status", onboardingStatusFilter);
          }
          const [obRes, invRes] = await Promise.all([
            adminApi<{ onboardings: ClientOnboardingRecord[] }>(
              `onboarding?${params.toString()}`
            ),
            adminApi<{ invites: OnboardingInviteRecord[] }>(
              "onboarding/invites"
            ),
          ]);
          if (active) {
            setOnboardings(obRes.onboardings ?? []);
            setInvites(invRes.invites ?? []);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error
                ? err.message
                : "Failed to load onboarding records."
            );
          }
        }
      } else if (tab === "marketing" && isAdmin) {
        try {
          const [campRes, subRes] = await Promise.all([
            adminApi<{ campaigns: EmailCampaignRecord[] }>("campaigns"),
            adminApi<{ subscribers: SubscriberRecord[] }>(
              "subscribers?limit=100"
            ),
          ]);
          if (active) {
            setCampaigns(campRes.campaigns ?? []);
            setMarketingSubscribers(subRes.subscribers ?? []);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error
                ? err.message
                : "Failed to load email marketing workspace."
            );
          }
        }
      } else if (tab === "audit") {
        try {
          const res = await adminApi<{ audit_logs: AuditLogRecord[] }>(
            "audit-logs?limit=50"
          );
          if (active) {
            setAuditLogs(res.audit_logs ?? []);
          }
        } catch (err) {
          if (active) {
            setBannerError(
              err instanceof Error ? err.message : "Failed to load audit logs."
            );
          }
        }
      }
    }
    void syncTab();
    return () => {
      active = false;
    };
  }, [tab, statusFilter, typeFilter, onboardingStatusFilter, isAdmin]);

  const handleSelectInquiry = async (id: string) => {
    try {
      const detail = await adminApi<InquiryWithAttachments>(`inquiries/${id}`);
      setSelectedInquiry(detail);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Unable to load inquiry.");
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      const updated = await adminApi<Inquiry>(`inquiries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: updated.status } : item))
      );
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: updated.status });
      }
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const handleDownloadAttachment = async (attachmentId: string) => {
    try {
      const res = await adminApi<{ download_url: string }>(
        `attachments/${attachmentId}/download`
      );
      window.open(res.download_url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Unable to generate download URL."
      );
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceSlug.trim() || !newServiceTitle.trim() || !newServiceSummary.trim()) {
      return;
    }
    try {
      await adminApi("services", {
        method: "POST",
        body: JSON.stringify({
          slug: newServiceSlug.trim().toLowerCase(),
          title: newServiceTitle.trim(),
          summary: newServiceSummary.trim(),
          deliverables: ["Architecture & Delivery"],
          is_published: true,
          sort_order: services.length + 1,
        }),
      });
      setNewServiceSlug("");
      setNewServiceTitle("");
      setNewServiceSummary("");
      await loadCms();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Create service failed.");
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await adminApi(`services/${id}`, { method: "DELETE" });
      await loadCms();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Delete service failed.");
    }
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
    try {
      await adminApi("faqs", {
        method: "POST",
        body: JSON.stringify({
          category: "general",
          question: newFaqQuestion.trim(),
          answer: newFaqAnswer.trim(),
          is_published: true,
          sort_order: faqs.length + 1,
        }),
      });
      setNewFaqQuestion("");
      setNewFaqAnswer("");
      await loadCms();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Create FAQ failed.");
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      await adminApi(`faqs/${id}`, { method: "DELETE" });
      await loadCms();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Delete FAQ failed.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail.trim() || !newUserName.trim() || !newUserPassword) return;
    try {
      await adminApi("users", {
        method: "POST",
        body: JSON.stringify({
          email: newUserEmail.trim(),
          full_name: newUserName.trim(),
          password: newUserPassword,
          role: newUserRole,
        }),
      });
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPassword("");
      await loadUsersAndSubscribers();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Create user failed.");
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError(null);
    try {
      const created = await adminApi<OnboardingInviteRecord>(
        "onboarding/invites",
        {
          method: "POST",
          body: JSON.stringify({
            company_name: inviteCompany.trim(),
            contact_email: inviteEmail.trim(),
            notes: inviteNotes.trim(),
          }),
        }
      );
      setInvites((prev) => [created, ...prev]);
      setInviteCompany("");
      setInviteEmail("");
      setInviteNotes("");
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Failed to generate invite link."
      );
    }
  };

  const handleUpdateOnboardingStatus = async (
    id: string,
    status: OnboardingStatus
  ) => {
    try {
      const updated = await adminApi<ClientOnboardingRecord>(
        `onboarding/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setOnboardings((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      if (selectedOnboarding?.id === id) {
        setSelectedOnboarding(updated);
      }
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Onboarding status update failed."
      );
    }
  };

  const handleSendCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError(null);
    setCampaignNotice(null);
    setSendingCampaign(true);
    try {
      const created = await adminApi<EmailCampaignRecord>("campaigns/send", {
        method: "POST",
        body: JSON.stringify({
          subject: campaignSubject.trim(),
          audience_segment: campaignSegment,
          headline: campaignHeadline.trim(),
          body: campaignBody.trim(),
          cta_label: campaignCtaLabel.trim(),
          cta_url: campaignCtaUrl.trim(),
        }),
      });
      setCampaigns((prev) => [created, ...prev]);
      setCampaignNotice(
        `Campaign "${created.subject}" dispatched to ${created.recipient_count} recipient(s).`
      );
      setCampaignSubject("");
      setCampaignHeadline("");
      setCampaignBody("");
      setCampaignCtaLabel("");
      setCampaignCtaUrl("");
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : "Failed to send email campaign."
      );
    } finally {
      setSendingCampaign(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/portal/login");
    router.refresh();
  };

  const tabs: { id: PortalTab; label: string; adminOnly?: boolean }[] = [
    { id: "inquiries", label: "Inquiries" },
    { id: "onboarding", label: "Client Onboarding", adminOnly: true },
    { id: "marketing", label: "Email Marketing", adminOnly: true },
    { id: "cms", label: "CMS Content", adminOnly: true },
    { id: "users", label: "Users & Subscribers", adminOnly: true },
    { id: "audit", label: "Audit Logs" },
    { id: "appearance", label: "Appearance" },
  ];

  return (
    <div className="min-h-svh bg-canvas text-light">
      {/* Top Portal Bar */}
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-contrast-bg font-mono text-[11px] font-bold text-contrast-text">
                0906
              </span>
              <span className="font-mono text-xs font-semibold tracking-widest text-light">
                ENTERPRISE PORTAL
              </span>
            </Link>
            <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-signal">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-light-muted sm:inline">
              Signed in as <strong className="text-light">{user.full_name}</strong> ({user.email})
            </span>
            <Link
              href="/"
              className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-light-muted hover:border-signal hover:text-light"
            >
              Public Site
            </Link>
            <Button onClick={handleLogout} variant="outline" size="sm">
              Sign Out
            </Button>
          </div>
        </div>

        {/* Sub-nav tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {tabs
            .filter((t) => !t.adminOnly || isAdmin)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 font-mono text-xs font-medium transition-colors",
                  tab === t.id
                    ? "bg-contrast-bg text-contrast-text"
                    : "text-light-muted hover:bg-hover-surface hover:text-light"
                )}
              >
                {t.label}
              </button>
            ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {bannerError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
          >
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="font-mono underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* CLIENT ONBOARDING TAB */}
        {tab === "onboarding" && isAdmin && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Shareable Onboarding Link Generator */}
              <form
                onSubmit={handleCreateInvite}
                className="space-y-4 rounded-xl border border-line bg-surface p-6 lg:col-span-5"
              >
                <div>
                  <h2 className="text-lg font-semibold text-light">
                    Generate Onboarding Link
                  </h2>
                  <p className="mt-1 text-xs text-light-muted">
                    Create a personalized registration link to share with a new
                    client.
                  </p>
                </div>

                <input
                  type="text"
                  placeholder="Client Company Name (optional)"
                  value={inviteCompany}
                  onChange={(e) => setInviteCompany(e.target.value)}
                  className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
                <input
                  type="email"
                  placeholder="Client Contact Email (optional)"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
                <input
                  type="text"
                  placeholder="Welcome Note (e.g. Q1 Web Platform Kickoff)"
                  value={inviteNotes}
                  onChange={(e) => setInviteNotes(e.target.value)}
                  className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
                <Button type="submit" variant="primary" size="sm">
                  Generate Shareable Link
                </Button>

                {invites.length > 0 && (
                  <div className="space-y-2 border-t border-line pt-4">
                    <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
                      Recent Invite Links
                    </p>
                    {invites.slice(0, 4).map((inv) => {
                      const origin =
                        typeof window !== "undefined"
                          ? window.location.origin
                          : "";
                      const fullUrl = `${origin}/onboarding?invite=${inv.token}`;
                      const copied = copiedInviteToken === inv.token;
                      return (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-light">
                              {inv.company_name || "General Client Invite"}
                            </p>
                            <p className="truncate font-mono text-[10px] text-light-muted">
                              /onboarding?invite={inv.token.slice(0, 14)}...
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(fullUrl);
                              setCopiedInviteToken(inv.token);
                              setTimeout(() => setCopiedInviteToken(null), 2000);
                            }}
                            className="shrink-0 cursor-pointer rounded-full border border-signal/40 bg-signal-soft px-3 py-1 font-mono text-[10px] font-semibold text-signal hover:bg-signal hover:text-white"
                          >
                            {copied ? "Copied!" : "Copy Link"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </form>

              {/* High-End Client Onboarding Log List */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
                  <h2 className="text-lg font-semibold text-light">
                    Registered Clients ({onboardings.length})
                  </h2>
                  <select
                    aria-label="Filter onboardings by status"
                    value={onboardingStatusFilter}
                    onChange={(e) => setOnboardingStatusFilter(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                {onboardings.length === 0 ? (
                  <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-light-muted">
                    No client onboardings logged yet. Share your{" "}
                    <Link href="/onboarding" className="text-signal underline">
                      /onboarding
                    </Link>{" "}
                    link to register a client.
                  </div>
                ) : (
                  <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {onboardings.map((ob) => (
                      <button
                        key={ob.id}
                        type="button"
                        onClick={() => setSelectedOnboarding(ob)}
                        className={cn(
                          "flex w-full cursor-pointer items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-hover-surface",
                          selectedOnboarding?.id === ob.id && "bg-hover-surface"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-light">
                              {ob.company_name}
                            </span>
                            {ob.industry && (
                              <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-light-muted">
                                {ob.industry}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-light-muted">
                            {ob.contact_name} • {ob.contact_email}
                          </p>
                          {Array.isArray(ob.project_scope) &&
                            ob.project_scope.length > 0 && (
                              <p className="mt-1.5 truncate font-mono text-[11px] text-signal">
                                {ob.project_scope.join(" • ")}
                              </p>
                            )}
                        </div>
                        <span className="shrink-0 rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-signal uppercase">
                          {ob.status}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {selectedOnboarding && (
                  <div className="rounded-xl border border-line bg-surface p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-light">
                          {selectedOnboarding.company_name}
                        </h3>
                        <p className="text-xs text-light-muted">
                          {selectedOnboarding.contact_name} •{" "}
                          {selectedOnboarding.contact_email}
                          {selectedOnboarding.contact_phone
                            ? ` • ${selectedOnboarding.contact_phone}`
                            : ""}
                        </p>
                      </div>
                      <select
                        aria-label="Update onboarding status"
                        value={selectedOnboarding.status}
                        onChange={(e) =>
                          void handleUpdateOnboardingStatus(
                            selectedOnboarding.id,
                            e.target.value as OnboardingStatus
                          )
                        }
                        className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    {selectedOnboarding.goals && (
                      <p className="mt-4 rounded-lg border border-line bg-canvas p-3.5 text-xs leading-relaxed text-light">
                        {selectedOnboarding.goals}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-light-muted">
                      <span>Timeline: {selectedOnboarding.timeline || "—"}</span>
                      <span>Tier: {selectedOnboarding.budget_tier || "—"}</span>
                      <span>
                        Marketing Opt-In:{" "}
                        {selectedOnboarding.marketing_opt_in ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* EMAIL MARKETING TAB */}
        {tab === "marketing" && isAdmin && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSendCampaign}
              className="space-y-4 rounded-xl border border-line bg-surface p-6 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-light">
                    Email Marketing Studio
                  </h2>
                  <p className="mt-1 text-xs text-light-muted">
                    Compose and send branded updates to opted-in clients and
                    subscribers ({marketingSubscribers.length} active
                    subscribers).
                  </p>
                </div>
              </div>

              {campaignNotice && (
                <div className="rounded-lg border border-emerald/40 bg-emerald/10 px-3.5 py-2.5 text-xs text-emerald">
                  {campaignNotice}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[11px] text-light-muted uppercase">
                    Email Subject *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Q2 Digital Growth Briefing"
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] text-light-muted uppercase">
                    Audience Segment
                  </label>
                  <select
                    value={campaignSegment}
                    onChange={(e) => setCampaignSegment(e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  >
                    <option value="all">All Opted-In Clients &amp; Subscribers</option>
                    <option value="enterprise">Enterprise &amp; Onboarded Clients</option>
                    <option value="founder">Founders</option>
                    <option value="investor">Investors</option>
                    <option value="general">General Updates</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] text-light-muted uppercase">
                  Email Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Headline shown inside the email"
                  value={campaignHeadline}
                  onChange={(e) => setCampaignHeadline(e.target.value)}
                  className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] text-light-muted uppercase">
                  Message Body *
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Write your announcement, client update, or service offer..."
                  value={campaignBody}
                  onChange={(e) => setCampaignBody(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="CTA Button Label (optional)"
                  value={campaignCtaLabel}
                  onChange={(e) => setCampaignCtaLabel(e.target.value)}
                  className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
                <input
                  type="url"
                  placeholder="CTA URL (https://...)"
                  value={campaignCtaUrl}
                  onChange={(e) => setCampaignCtaUrl(e.target.value)}
                  className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={sendingCampaign}
              >
                {sendingCampaign ? "Dispatching..." : "Send Email Campaign"}
              </Button>
            </form>

            {/* Live Preview & Sent Campaigns Log */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-mono text-[11px] tracking-wider text-signal uppercase">
                  Live Email Preview
                </p>
                <div className="mt-3 overflow-hidden rounded-xl border border-line bg-canvas">
                  <div className="border-b border-line bg-surface-card px-4 py-2.5 font-mono text-[10px] font-bold tracking-widest text-light uppercase">
                    0906 TECHNOLOGIES
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-light">
                      {campaignHeadline || "Your campaign headline appears here"}
                    </h3>
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-light-muted">
                      {campaignBody ||
                        "Write your message on the left to preview how clients will read it in their inbox."}
                    </p>
                    {campaignCtaLabel && (
                      <span className="mt-3 inline-block rounded-full bg-signal px-3.5 py-1.5 text-[11px] font-semibold text-white">
                        {campaignCtaLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface p-5">
                <h3 className="text-sm font-semibold text-light">
                  Sent Campaigns ({campaigns.length})
                </h3>
                {campaigns.length === 0 ? (
                  <p className="mt-2 text-xs text-light-muted">
                    No campaigns sent yet.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {campaigns.map((c) => (
                      <li
                        key={c.id}
                        className="rounded-lg border border-line bg-canvas px-3 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-light">
                            {c.subject}
                          </span>
                          <span className="font-mono text-[10px] text-emerald uppercase">
                            {c.recipient_count} sent
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] text-light-muted">
                          Segment: {c.audience_segment} •{" "}
                          {new Date(c.sent_at).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === "inquiries" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
                <h1 className="text-lg font-semibold text-light">
                  Inquiries ({inquiries.length})
                </h1>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                  >
                    <option value="">All Statuses</option>
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <select
                    aria-label="Filter by inquiry type"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as InquiryType | "")}
                    className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                  >
                    <option value="">All Types</option>
                    <option value="enterprise_client">Enterprise</option>
                    <option value="founder">Founder</option>
                    <option value="investor">Investor</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>

              {loadingInquiries ? (
                <div className="h-48 animate-pulse rounded-xl border border-line bg-surface" />
              ) : inquiries.length === 0 ? (
                <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-light-muted">
                  No inquiries match the current filters.
                </div>
              ) : (
                <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                  {inquiries.map((inq) => (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => void handleSelectInquiry(inq.id)}
                      className={cn(
                        "flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-hover-surface",
                        selectedInquiry?.id === inq.id && "bg-hover-surface"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-light">
                            {inq.full_name}
                          </span>
                          <span className="font-mono text-[10px] uppercase text-light-muted">
                            {inq.inquiry_type.replace("_", " ")}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-light-muted">
                          {inq.email}
                          {inq.company ? ` • ${inq.company}` : ""}
                        </p>
                        <p className="mt-1.5 line-clamp-2 text-xs text-light-muted">
                          {inq.message}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                          STATUS_BADGE[inq.status]
                        )}
                      >
                        {inq.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Detail Drawer */}
            <div className="lg:col-span-5">
              {selectedInquiry ? (
                <div className="sticky top-6 rounded-xl border border-line bg-surface p-6">
                  <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-signal">
                        {selectedInquiry.inquiry_type.replace("_", " ")}
                      </p>
                      <h2 className="mt-1 text-xl font-semibold text-light">
                        {selectedInquiry.full_name}
                      </h2>
                      <p className="font-mono text-xs text-light-muted">
                        {selectedInquiry.email}
                      </p>
                    </div>
                    <select
                      aria-label="Update inquiry status"
                      value={selectedInquiry.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          selectedInquiry.id,
                          e.target.value as InquiryStatus
                        )
                      }
                      className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                    >
                      <option value="new">new</option>
                      <option value="reviewing">reviewing</option>
                      <option value="contacted">contacted</option>
                      <option value="archived">archived</option>
                    </select>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="font-mono text-light-muted">Company</dt>
                      <dd className="mt-0.5 text-light">
                        {selectedInquiry.company || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-light-muted">Role</dt>
                      <dd className="mt-0.5 text-light">
                        {selectedInquiry.role_title || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-light-muted">Budget Tier</dt>
                      <dd className="mt-0.5 text-light">
                        {selectedInquiry.budget_tier || "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-light-muted">Submitted</dt>
                      <dd className="mt-0.5 text-light">
                        {new Date(selectedInquiry.created_at).toLocaleString()}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 border-t border-line pt-4">
                    <p className="font-mono text-[11px] uppercase text-light-muted">
                      Message
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-light">
                      {selectedInquiry.message}
                    </p>
                  </div>

                  {selectedInquiry.attachments &&
                    selectedInquiry.attachments.length > 0 && (
                      <div className="mt-5 border-t border-line pt-4">
                        <p className="font-mono text-[11px] uppercase text-light-muted">
                          Attachments
                        </p>
                        <ul className="mt-2 space-y-2">
                          {selectedInquiry.attachments.map((att) => (
                            <li
                              key={att.id}
                              className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                            >
                              <span className="truncate font-mono text-light">
                                {att.filename}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDownloadAttachment(att.id)
                                }
                                className="ml-3 font-mono text-signal hover:underline"
                              >
                                Download
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              ) : (
                <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-light-muted">
                  Select an inquiry to inspect details, attachments, and triage
                  status.
                </div>
              )}
            </div>
          </div>
        )}

        {/* CMS TAB (ADMIN) */}
        {tab === "cms" && isAdmin && (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Services */}
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="text-lg font-semibold text-light">
                Services ({services.length})
              </h2>
              <form onSubmit={handleCreateService} className="mt-4 space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="slug (e.g. cloud-audit)"
                    value={newServiceSlug}
                    onChange={(e) => setNewServiceSlug(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                  <input
                    type="text"
                    placeholder="Service title"
                    value={newServiceTitle}
                    onChange={(e) => setNewServiceTitle(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Summary description"
                  value={newServiceSummary}
                  onChange={(e) => setNewServiceSummary(e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
                <Button type="submit" variant="primary" size="sm">
                  Add Service
                </Button>
              </form>

              <ul className="mt-5 divide-y divide-line border-t border-line">
                {services.map((svc) => (
                  <li
                    key={svc.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-light">{svc.title}</p>
                      <p className="font-mono text-[11px] text-light-muted">
                        /{svc.slug}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteService(svc.id)}
                      className="font-mono text-rose-400 hover:underline"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {/* FAQs + Projects */}
            <div className="space-y-8">
              <section className="rounded-xl border border-line bg-surface p-6">
                <h2 className="text-lg font-semibold text-light">
                  FAQs ({faqs.length})
                </h2>
                <form onSubmit={handleCreateFaq} className="mt-4 space-y-3">
                  <input
                    type="text"
                    placeholder="Question"
                    value={newFaqQuestion}
                    onChange={(e) => setNewFaqQuestion(e.target.value)}
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={newFaqAnswer}
                    onChange={(e) => setNewFaqAnswer(e.target.value)}
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    Add FAQ
                  </Button>
                </form>

                <ul className="mt-5 divide-y divide-line border-t border-line">
                  {faqs.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-start justify-between gap-3 py-3 text-xs"
                    >
                      <p className="font-medium text-light">{f.question}</p>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFaq(f.id)}
                        className="shrink-0 font-mono text-rose-400 hover:underline"
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-line bg-surface p-6">
                <h2 className="text-lg font-semibold text-light">
                  Published Projects ({projects.length})
                </h2>
                <ul className="mt-4 divide-y divide-line">
                  {projects.map((p) => (
                    <li key={p.id} className="py-2.5 text-xs">
                      <p className="font-semibold text-light">{p.title}</p>
                      <p className="font-mono text-[11px] text-light-muted">
                        /projects/{p.slug} • {p.industry || "Enterprise"}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* USERS & SUBSCRIBERS TAB (ADMIN) */}
        {tab === "users" && isAdmin && (
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="text-lg font-semibold text-light">
                Team Accounts ({users.length})
              </h2>
              <form onSubmit={handleCreateUser} className="mt-4 space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="password"
                    placeholder="Initial password (min 10 chars)"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
                  />
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                    className="rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
                  >
                    <option value="staff">staff</option>
                    <option value="partner">partner</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Create Account
                </Button>
              </form>

              <ul className="mt-5 divide-y divide-line border-t border-line">
                {users.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-light">{u.full_name}</p>
                      <p className="font-mono text-[11px] text-light-muted">
                        {u.email}
                      </p>
                    </div>
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-signal">
                      {u.role}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-line bg-surface p-6">
              <h2 className="text-lg font-semibold text-light">
                Subscribers ({subscribers.length})
              </h2>
              <ul className="mt-4 divide-y divide-line">
                {subscribers.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <span className="font-mono text-light">{s.email}</span>
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-light-muted">
                      {s.subscriber_type}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {tab === "audit" && (
          <section className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-lg font-semibold text-light">
                Immutable Audit Trail
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-canvas font-mono text-[11px] uppercase text-light-muted">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Resource</th>
                    <th className="px-4 py-3">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-hover-surface/50">
                      <td className="px-4 py-3 font-mono text-light-muted">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-signal">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 font-mono text-light">
                        {log.resource_type}:{log.resource_id}
                      </td>
                      <td className="px-4 py-3 font-mono text-light-muted">
                        {log.ip_address || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* APPEARANCE TAB */}
        {tab === "appearance" && (
          <section className="rounded-xl border border-line bg-surface p-6 sm:p-8">
            <div className="max-w-2xl">
              <h2 className="text-lg font-semibold text-light">Appearance</h2>
              <p className="mt-1 text-sm text-light-muted">
                Choose how the admin portal looks on this device.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {APPEARANCE_OPTIONS.map((option) => {
                  const selected = themePref === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setThemePref(option.id);
                        applyThemePreference(option.id);
                      }}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-4 text-left transition-all",
                        selected
                          ? "border-signal bg-signal-soft"
                          : "border-line bg-canvas hover:border-signal/60 hover:bg-hover-surface"
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-light">
                          {option.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-2.5 w-2.5 rounded-full border",
                            selected
                              ? "border-signal bg-signal"
                              : "border-line-strong bg-transparent"
                          )}
                        />
                      </div>
                      <span className="mt-1.5 text-xs text-light-muted">
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
