"use client";

import { useEffect, useState } from "react";
import type {
  Inquiry,
  InquiryStatus,
  InquiryType,
  InquiryWithAttachments,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi, STATUS_BADGE } from "./portalApi";

export function InquiriesTab({ onError }: { onError: (msg: string) => void }) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [selectedInquiry, setSelectedInquiry] =
    useState<InquiryWithAttachments | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        if (typeFilter) params.set("type", typeFilter);
        const res = await adminApi<{ inquiries: Inquiry[] }>(
          `inquiries?${params.toString()}`
        );
        if (active) setInquiries(res.inquiries ?? []);
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load inquiries."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter, typeFilter, onError]);

  const handleSelectInquiry = async (id: string) => {
    try {
      const detail = await adminApi<InquiryWithAttachments>(`inquiries/${id}`);
      setSelectedInquiry(detail);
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
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: updated.status });
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Status update failed.");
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
        err instanceof Error
          ? err.message
          : "Unable to generate download URL."
      );
    }
  };

  return (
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
              onChange={(e) =>
                setTypeFilter(e.target.value as InquiryType | "")
              }
              className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
            >
              <option value="">All Types</option>
              <option value="enterprise_client">Enterprise</option>
              <option value="founder">Founder</option>
              <option value="investor">Investor</option>
              <option value="training">Training</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        {loading ? (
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
                  "flex w-full cursor-pointer items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-hover-surface",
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
            Select an inquiry to inspect details, attachments, and triage
            status.
          </div>
        )}
      </div>
    </div>
  );
}
