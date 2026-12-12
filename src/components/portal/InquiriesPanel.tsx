"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  AuthUser,
  Inquiry,
  InquiryStatus,
  InquiryType,
  InquiryWithAttachments,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portal-api";

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: "border-signal/40 bg-signal-soft text-signal",
  reviewing: "border-amber-400/40 bg-amber-500/10 text-amber-300",
  contacted: "border-emerald/40 bg-emerald/10 text-emerald",
  archived: "border-line bg-canvas text-light-muted",
};

const PAGE_SIZE = 20;

export function InquiriesPanel({
  currentUser,
  onError,
}: {
  currentUser: AuthUser;
  onError: (msg: string) => void;
}) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [assignableUsers, setAssignableUsers] = useState<AuthUser[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<InquiryWithAttachments | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        if (typeFilter) params.set("inquiry_type", typeFilter);
        params.set("limit", String(PAGE_SIZE));
        params.set("offset", String(offset));

        const data = await adminApi<{ inquiries: Inquiry[] }>(
          `inquiries?${params.toString()}`
        );
        if (active) {
          setInquiries(data.inquiries ?? []);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          onError(err instanceof Error ? err.message : "Failed to load inquiries.");
          setLoading(false);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter, typeFilter, offset, onError]);

  useEffect(() => {
    if (currentUser.role !== "admin") return;
    let active = true;
    async function loadStaff() {
      try {
        const res = await adminApi<{ users: AuthUser[] }>("users?limit=100");
        if (active) setAssignableUsers(res.users ?? []);
      } catch {
        // Non-critical if user list fails
      }
    }
    void loadStaff();
    return () => {
      active = false;
    };
  }, [currentUser.role]);

  const handleSelect = async (id: string) => {
    try {
      const detail = await adminApi<InquiryWithAttachments>(`inquiries/${id}`);
      setSelected(detail);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Unable to load inquiry.");
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      const updated = await adminApi<Inquiry>(`inquiries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: updated.status } : item
        )
      );
      if (selected?.id === id) {
        setSelected({ ...selected, status: updated.status });
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Status update failed.");
    }
  };

  const handleAssign = async (id: string, assignedTo: string) => {
    try {
      const updated = await adminApi<Inquiry>(`inquiries/${id}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ assigned_to: assignedTo }),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, assigned_to: updated.assigned_to } : item
        )
      );
      if (selected?.id === id) {
        setSelected({ ...selected, assigned_to: updated.assigned_to });
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Assignment failed.");
    }
  };

  const handleDownloadAttachment = async (attachmentId: string) => {
    try {
      const res = await adminApi<{ download_url: string }>(
        `attachments/${attachmentId}/download`
      );
      window.open(res.download_url, "_blank", "noopener,noreferrer");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Unable to generate download URL."
      );
    }
  };

  const filtered = searchQuery.trim()
    ? inquiries.filter((i) => {
        const q = searchQuery.toLowerCase();
        return (
          i.full_name.toLowerCase().includes(q) ||
          i.email.toLowerCase().includes(q) ||
          (i.company ?? "").toLowerCase().includes(q) ||
          i.message.toLowerCase().includes(q)
        );
      })
    : inquiries;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-semibold text-light">
              Inquiries ({filtered.length})
            </h1>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setOffset(0);
                  setStatusFilter(e.target.value);
                }}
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
                onChange={(e) => {
                  setOffset(0);
                  setTypeFilter(e.target.value as InquiryType | "");
                }}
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

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, company, or message..."
            className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="h-48 animate-pulse rounded-xl border border-line bg-surface" />
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-light-muted">
            No inquiries match the current filters.
          </div>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {filtered.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => void handleSelect(inq.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-hover-surface",
                  selected?.id === inq.id && "bg-hover-surface"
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

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
          >
            &larr; Previous
          </Button>
          <span className="font-mono text-xs text-light-muted">
            Offset {offset}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={inquiries.length < PAGE_SIZE}
            onClick={() => setOffset((o) => o + PAGE_SIZE)}
          >
            Next &rarr;
          </Button>
        </div>
      </div>

      {/* Detail Drawer */}
      <div className="lg:col-span-5">
        {selected ? (
          <div className="sticky top-6 rounded-xl border border-line bg-surface p-6">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase text-signal">
                  {selected.inquiry_type.replace("_", " ")}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-light">
                  {selected.full_name}
                </h2>
                <p className="font-mono text-xs text-light-muted">
                  {selected.email}
                </p>
              </div>
              <select
                aria-label="Update inquiry status"
                value={selected.status}
                onChange={(e) =>
                  void handleStatusChange(
                    selected.id,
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
                <dd className="mt-0.5 text-light">{selected.company || "—"}</dd>
              </div>
              <div>
                <dt className="font-mono text-light-muted">Role</dt>
                <dd className="mt-0.5 text-light">
                  {selected.role_title || "—"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-light-muted">Budget Tier</dt>
                <dd className="mt-0.5 text-light">
                  {selected.budget_tier || "—"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-light-muted">Submitted</dt>
                <dd className="mt-0.5 text-light">
                  {new Date(selected.created_at).toLocaleString()}
                </dd>
              </div>
            </dl>

            {/* Assignment Control */}
            <div className="mt-4 border-t border-line pt-4">
              <label
                htmlFor="assign-inquiry"
                className="block font-mono text-[11px] uppercase text-light-muted"
              >
                Assigned Owner
              </label>
              <select
                id="assign-inquiry"
                value={selected.assigned_to ?? ""}
                onChange={(e) =>
                  void handleAssign(selected.id, e.target.value)
                }
                className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 font-mono text-xs text-light"
              >
                <option value="">Unassigned</option>
                {assignableUsers.length > 0 ? (
                  assignableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name} ({u.role})
                    </option>
                  ))
                ) : (
                  <option value={currentUser.id}>
                    Assign to me ({currentUser.full_name})
                  </option>
                )}
              </select>
            </div>

            <div className="mt-5 border-t border-line pt-4">
              <p className="font-mono text-[11px] uppercase text-light-muted">
                Message
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-light">
                {selected.message}
              </p>
            </div>

            {selected.attachments && selected.attachments.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="font-mono text-[11px] uppercase text-light-muted">
                  Attachments
                </p>
                <ul className="mt-2 space-y-2">
                  {selected.attachments.map((att) => (
                    <li
                      key={att.id}
                      className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                    >
                      <span className="truncate font-mono text-light">
                        {att.filename}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDownloadAttachment(att.id)}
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
            Select an inquiry to inspect details, assign ownership, download
            attachments, and update status.
          </div>
        )}
      </div>
    </div>
  );
}
