"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  AuthUser,
  Inquiry,
  InquiryStatus,
  InquiryWithAttachments,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi, STATUS_BADGE } from "./portalApi";
import { PortalModal } from "./PortalModal";

const TYPE_LABELS: Record<string, string> = {
  enterprise_client: "Enterprise Client",
  founder: "Founder / Startup",
  investor: "Investor / Partner",
  training: "Corporate Training",
  general: "General Inquiry",
};

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "IN";
}

function extractPhone(message: string): string {
  const match = message.match(/(\+?[0-9][0-9\s\-()]{8,16})/);
  return match ? match[1].trim() : "";
}

export function InquiriesTab({ onError }: { onError: (msg: string) => void }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [team, setTeam] = useState<AuthUser[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<InquiryWithAttachments | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Convert to Client Onboarding Modal
  const [convertOpen, setConvertOpen] = useState(false);
  const [convCompany, setConvCompany] = useState("");
  const [convIndustry, setConvIndustry] = useState("Real Estate");
  const [convPhone, setConvPhone] = useState("");
  const [converting, setConverting] = useState(false);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (typeFilter) params.set("type", typeFilter);
      const q = params.toString();
      const res = await adminApi<{ inquiries: Inquiry[] }>(
        `inquiries${q ? `?${q}` : ""}`
      );
      const rows = res.inquiries ?? [];
      setInquiries(rows);
      setSelectedId((prev) =>
        prev && rows.some((r) => r.id === prev) ? prev : (rows[0]?.id ?? null)
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to load inquiries."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, onError]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (typeFilter) params.set("type", typeFilter);
    const q = params.toString();

    adminApi<{ inquiries: Inquiry[] }>(`inquiries${q ? `?${q}` : ""}`)
      .then((res) => {
        if (!active) return;
        const rows = res.inquiries ?? [];
        setInquiries(rows);
        setSelectedId((prev) =>
          prev && rows.some((r) => r.id === prev) ? prev : (rows[0]?.id ?? null)
        );
      })
      .catch((err) => {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load inquiries."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, typeFilter, onError]);

  // Load team members for assignment dropdown (non-blocking for non-admin roles)
  useEffect(() => {
    let active = true;
    adminApi<{ users: AuthUser[] }>("users")
      .then((res) => {
        if (active) setTeam((res.users ?? []).filter((u) => u.is_active));
      })
      .catch(() => {
        // Non-admin roles don't have access to /users
      });
    return () => {
      active = false;
    };
  }, []);

  // Load full detail (with attachments) for selected inquiry
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    adminApi<InquiryWithAttachments>(`inquiries/${selectedId}`)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch(() => {
        // Keep basic row info if detail fetch fails
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (i) =>
        i.full_name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        (i.company || "").toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
    );
  }, [inquiries, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: inquiries.length,
      newCount: inquiries.filter((i) => i.status === "new").length,
      reviewing: inquiries.filter((i) => i.status === "reviewing").length,
      contacted: inquiries.filter((i) => i.status === "contacted").length,
    };
  }, [inquiries]);

  const activeInquiry =
    detail && detail.id === selectedId
      ? detail
      : inquiries.find((i) => i.id === selectedId) ?? null;

  const activePhone = activeInquiry ? extractPhone(activeInquiry.message) : "";

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setUpdatingStatus(true);
    setNotice(null);
    try {
      await adminApi(`inquiries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item
        )
      );
      setDetail((prev) =>
        prev && prev.id === id ? { ...prev, status: nextStatus } : prev
      );
      setNotice(`Status updated to ${nextStatus}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssign = async (id: string, assigneeId: string) => {
    setAssigning(true);
    setNotice(null);
    try {
      await adminApi(`inquiries/${id}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ assigned_to: assigneeId }),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, assigned_to: assigneeId || null } : item
        )
      );
      setDetail((prev) =>
        prev && prev.id === id
          ? { ...prev, assigned_to: assigneeId || null }
          : prev
      );
      setNotice("Assignment updated.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to assign inquiry.");
    } finally {
      setAssigning(false);
    }
  };

  const handleOpenConvert = () => {
    if (!activeInquiry) return;
    setConvCompany(activeInquiry.company || activeInquiry.full_name);
    setConvPhone(activePhone);
    setConvertOpen(true);
  };

  const handleConvertToClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry || !convCompany.trim()) return;
    setConverting(true);
    try {
      await adminApi("onboarding", {
        method: "POST",
        body: JSON.stringify({
          company_name: convCompany.trim(),
          industry: convIndustry,
          contact_name: activeInquiry.full_name,
          contact_email: activeInquiry.email,
          contact_phone: convPhone.trim(),
          project_scope: ["Company Website & Portal"],
          budget_tier: activeInquiry.budget_tier || "Growth Platform",
          notes: activeInquiry.message,
          auto_enroll_marketing: true,
        }),
      });
      await handleStatusChange(activeInquiry.id, "contacted");
      setConvertOpen(false);
      setNotice(`Converted ${convCompany.trim()} into a registered client.`);
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Failed to convert inquiry to client."
      );
    } finally {
      setConverting(false);
    }
  };

  const handleDownloadAttachment = async (attachmentId: string) => {
    try {
      const res = await adminApi<{ download_url: string }>(
        `attachments/${attachmentId}/download`
      );
      if (res.download_url) {
        window.open(res.download_url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to download attachment."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Total Inquiries
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">{stats.total}</p>
          <p className="mt-1 text-xs text-light-muted">
            Website forms &amp; service tickets
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            New / Awaiting Triage
          </p>
          <p className="mt-2 text-2xl font-semibold text-signal">
            {stats.newCount}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Ready for first response
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            In Review
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {stats.reviewing}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Active scoping &amp; qualification
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Contacted
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {stats.contacted}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Followed up or converted
          </p>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer font-mono underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "", label: "All" },
              { id: "new", label: "New" },
              { id: "reviewing", label: "Reviewing" },
              { id: "contacted", label: "Contacted" },
              { id: "archived", label: "Archived" },
            ] as const
          ).map((pill) => (
            <button
              key={pill.id || "all"}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={cn(
                "cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                statusFilter === pill.id
                  ? "border-signal bg-signal-soft text-signal"
                  : "border-line bg-canvas text-light-muted hover:text-light"
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, or message..."
            className="h-9 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none sm:w-56 sm:flex-none"
          />

          <div className="relative">
            <select
              aria-label="Filter by inquiry type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 appearance-none rounded-xl border border-line bg-canvas pl-3 pr-8 text-xs text-light focus:border-signal focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="enterprise_client">Enterprise Client</option>
              <option value="founder">Founder / Startup</option>
              <option value="investor">Investor / Partner</option>
              <option value="training">Corporate Training</option>
              <option value="general">General Inquiry</option>
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void loadInquiries()}
            disabled={loading}
          >
            {loading ? "Syncing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Master-Detail Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Lead Queue */}
        <section className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-5">
          <div className="border-b border-line px-5 py-3.5">
            <p className="text-xs font-semibold text-light">
              Lead Queue ({filteredInquiries.length})
            </p>
          </div>
          <div className="max-h-136 divide-y divide-line overflow-y-auto">
            {loading && filteredInquiries.length === 0 ? (
              <p className="p-8 text-center text-xs text-light-muted">
                Loading inquiries...
              </p>
            ) : filteredInquiries.length === 0 ? (
              <p className="p-8 text-center text-xs text-light-muted">
                No inquiries match the current filters.
              </p>
            ) : (
              filteredInquiries.map((inq) => {
                const selected = inq.id === selectedId;
                return (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => setSelectedId(inq.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 p-4 text-left transition-colors",
                      selected ? "bg-signal-soft/40" : "hover:bg-canvas/60"
                    )}
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-mono text-xs font-semibold text-light">
                      {initialsFor(inq.full_name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-light">
                          {inq.full_name}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase",
                            STATUS_BADGE[inq.status]
                          )}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-light-muted">
                        {inq.email}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-light-muted">
                        {inq.message}
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-light-muted">
                        <span>
                          {TYPE_LABELS[inq.inquiry_type] || inq.inquiry_type}
                        </span>
                        <span>
                          {new Date(inq.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Detail Inspector */}
        <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
          {!activeInquiry ? (
            <div className="flex min-h-80 items-center justify-center text-center text-xs text-light-muted">
              Select an inquiry from the queue to inspect details, assign a team
              member, or convert into a client.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Top Header */}
              <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-signal">
                    {TYPE_LABELS[activeInquiry.inquiry_type] ||
                      activeInquiry.inquiry_type}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-light">
                    {activeInquiry.full_name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-light-muted">
                    {activeInquiry.email}
                    {activePhone ? ` • ${activePhone}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Status Selector */}
                  <div className="relative">
                    <select
                      aria-label="Update inquiry status"
                      disabled={updatingStatus}
                      value={activeInquiry.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          activeInquiry.id,
                          e.target.value as InquiryStatus
                        )
                      }
                      className="h-9 appearance-none rounded-xl border border-line bg-canvas pl-3 pr-8 text-xs font-medium capitalize text-light focus:border-signal focus:outline-none"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="contacted">Contacted</option>
                      <option value="archived">Archived</option>
                    </select>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
                    >
                      <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Assign Team Member */}
                  {team.length > 0 && (
                    <div className="relative">
                      <select
                        aria-label="Assign team member"
                        disabled={assigning}
                        value={activeInquiry.assigned_to ?? ""}
                        onChange={(e) =>
                          void handleAssign(activeInquiry.id, e.target.value)
                        }
                        className="h-9 appearance-none rounded-xl border border-line bg-canvas pl-3 pr-8 text-xs text-light focus:border-signal focus:outline-none"
                      >
                        <option value="">Unassigned</option>
                        {team.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.full_name}
                          </option>
                        ))}
                      </select>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
                      >
                        <path
                          d="M4 6l4 4 4-4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${activeInquiry.email}?subject=${encodeURIComponent(
                    `Re: Your Inquiry with 0906 Technologies`
                  )}`}
                >
                  <Button type="button" variant="secondary" size="sm">
                    Reply via Email
                  </Button>
                </a>
                {activePhone && (
                  <a
                    href={`https://wa.me/${activePhone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button type="button" variant="secondary" size="sm">
                      WhatsApp Lead
                    </Button>
                  </a>
                )}
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleOpenConvert}
                >
                  Convert to Client &rarr;
                </Button>
              </div>

              {/* Metadata Grid */}
              <div className="grid gap-3 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="font-mono text-[10px] uppercase text-light-muted">
                    Company
                  </p>
                  <p className="mt-1 text-xs font-medium text-light">
                    {activeInquiry.company || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-light-muted">
                    Role
                  </p>
                  <p className="mt-1 text-xs font-medium text-light">
                    {activeInquiry.role_title || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-light-muted">
                    Scope / Tier
                  </p>
                  <p className="mt-1 text-xs font-medium text-light">
                    {activeInquiry.budget_tier || "—"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-light-muted">
                    Submitted
                  </p>
                  <p className="mt-1 text-xs font-medium text-light">
                    {new Date(activeInquiry.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Message Body */}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  Message
                </p>
                <div className="mt-2 whitespace-pre-wrap rounded-xl border border-line bg-canvas p-4 text-sm leading-relaxed text-light">
                  {activeInquiry.message}
                </div>
              </div>

              {/* Attachments */}
              {detail &&
                detail.id === activeInquiry.id &&
                detail.attachments?.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                      Attachments ({detail.attachments.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {detail.attachments.map((att) => (
                        <Button
                          key={att.id}
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleDownloadAttachment(att.id)}
                        >
                          {att.filename}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
        </section>
      </div>

      {/* Convert to Client Onboarding Modal */}
      <PortalModal
        open={convertOpen}
        onClose={() => setConvertOpen(false)}
        eyebrow="Lead Conversion"
        title="Convert Inquiry to Client"
        description="Creates a registered client onboarding record and marks this inquiry as contacted."
      >
        <form
          onSubmit={(e) => void handleConvertToClient(e)}
          className="space-y-4"
        >
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">
              Company / Organization Name *
            </span>
            <input
              type="text"
              required
              value={convCompany}
              onChange={(e) => setConvCompany(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">Industry</span>
            <select
              value={convIndustry}
              onChange={(e) => setConvIndustry(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            >
              <option value="Real Estate">Real Estate</option>
              <option value="Media & Ministry">Media &amp; Ministry</option>
              <option value="Corporate Training">Corporate Training</option>
              <option value="Financial Services">Financial Services</option>
              <option value="Professional Services">Professional Services</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-light">
              Phone / WhatsApp
            </span>
            <input
              type="tel"
              value={convPhone}
              onChange={(e) => setConvPhone(e.target.value)}
              placeholder="+234..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConvertOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={converting}
            >
              {converting ? "Converting..." : "Confirm & Register Client"}
            </Button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
