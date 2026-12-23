"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { UserRole } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";

interface ApprovalItem {
  id: string;
  action_type: string;
  target_type: string;
  target_id: string;
  title: string;
  payload?: Record<string, unknown>;
  status: "pending" | "approved" | "rejected";
  requested_by_name?: string;
  review_note?: string;
  reviewed_at?: string | null;
  created_at: string;
}

const STATUS_STYLE: Record<ApprovalItem["status"], string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  rejected: "border-rose-500/30 bg-rose-500/10 text-rose-400",
};

export function ApprovalsTab({
  userRole,
  onError,
  onSuccess,
}: {
  userRole: UserRole;
  onError: (msg: string) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const isCeo = userRole === "super_admin";

  const loadApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const q = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
      const res = await adminApi<{ approvals: ApprovalItem[] }>(`approvals${q}`);
      setItems(res.approvals ?? []);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to load approval queue."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, onError]);

  useEffect(() => {
    let active = true;
    const q = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
    adminApi<{ approvals: ApprovalItem[] }>(`approvals${q}`)
      .then((res) => {
        if (active) setItems(res.approvals ?? []);
      })
      .catch((err) => {
        if (active) {
          onError(
            err instanceof Error ? err.message : "Failed to load approval queue."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, onError]);

  const handleReview = async (
    id: string,
    decision: "approved" | "rejected"
  ) => {
    setReviewingId(id);
    try {
      await adminApi(`approvals/${encodeURIComponent(id)}/review`, {
        method: "PATCH",
        body: JSON.stringify({
          decision,
          note:
            decision === "approved"
              ? "Approved by CEO / MD"
              : "Rejected by CEO / MD",
        }),
      });
      await loadApprovals();
      onSuccess?.(
        decision === "approved"
          ? "Request approved and applied automatically."
          : "Request rejected."
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to submit decision."
      );
    } finally {
      setReviewingId(null);
    }
  };

  const stats = useMemo(
    () => ({
      pending: items.filter((i) => i.status === "pending").length,
      approved: items.filter((i) => i.status === "approved").length,
      rejected: items.filter((i) => i.status === "rejected").length,
    }),
    [items]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Pending Review
          </p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Awaiting CEO / MD sign-off
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Approved
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {stats.approved}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Executed &amp; credited automatically
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Rejected
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {stats.rejected}
          </p>
          <p className="mt-1 text-xs text-light-muted">Declined requests</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-light">
              Executive Approval Queue
            </h2>
            <p className="mt-0.5 text-xs text-light-muted">
              Approving a token top-up automatically credits the target
              platform&apos;s email token balance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["", "pending", "approved", "rejected"] as const).map((st) => (
              <button
                key={st || "all"}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  "cursor-pointer rounded-lg border px-2.5 py-1 text-xs capitalize",
                  statusFilter === st
                    ? "border-signal bg-signal-soft text-signal"
                    : "border-line bg-canvas text-light-muted"
                )}
              >
                {st || "All"}
              </button>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void loadApprovals()}
              disabled={loading}
            >
              {loading ? "Syncing..." : "Refresh"}
            </Button>
          </div>
        </div>

        <div className="divide-y divide-line">
          {loading && items.length === 0 ? (
            <p className="p-8 text-center text-xs text-light-muted">
              Loading approval queue...
            </p>
          ) : items.length === 0 ? (
            <p className="p-8 text-center text-xs text-light-muted">
              No approval requests match this filter.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                        STATUS_STYLE[item.status]
                      )}
                    >
                      {item.status}
                    </span>
                    <p className="text-sm font-semibold text-light">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-light-muted">
                    Requested by {item.requested_by_name || "Team Member"} &bull;{" "}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                {item.status === "pending" && isCeo && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={reviewingId === item.id}
                      onClick={() => void handleReview(item.id, "rejected")}
                    >
                      Reject
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={reviewingId === item.id}
                      onClick={() => void handleReview(item.id, "approved")}
                    >
                      {reviewingId === item.id ? "Applying..." : "Approve"}
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
