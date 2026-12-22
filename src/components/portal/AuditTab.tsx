"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuditLogRecord } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";
import { PortalModal } from "./PortalModal";

const PAGE_SIZE = 25;

const RESOURCE_FILTERS: { id: string; label: string }[] = [
  { id: "", label: "All Events" },
  { id: "user", label: "Team & Access" },
  { id: "client_onboarding", label: "Onboarding" },
  { id: "financial_record", label: "Financials" },
  { id: "email_campaign", label: "Marketing" },
  { id: "site_setting", label: "Settings" },
  { id: "inquiry", label: "Inquiries" },
];

function formatActionTone(action: string): string {
  const lower = action.toLowerCase();
  if (
    lower.includes("delete") ||
    lower.includes("deactivat") ||
    lower.includes("revoke")
  ) {
    return "border-rose-500/30 bg-rose-500/10 text-rose-400";
  }
  if (
    lower.includes("create") ||
    lower.includes("approve") ||
    lower.includes("queued") ||
    lower.includes("sent") ||
    lower.includes("verified")
  ) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
  }
  if (lower.includes("setting") || lower.includes("role") || lower.includes("security")) {
    return "border-amber-500/30 bg-amber-500/10 text-amber-400";
  }
  return "border-signal/30 bg-signal/10 text-signal";
}

function formatHumanAction(action: string): string {
  return action
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function summarizeUserAgent(ua?: string): string {
  if (!ua) return "—";
  let browser = "Browser";
  if (ua.includes("Edg/")) browser = "Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Safari/") && !ua.includes("Chrome/")) browser = "Safari";
  else if (ua.includes("curl/")) return "API Client";

  let os = "";
  if (ua.includes("Macintosh") || ua.includes("Mac OS X")) os = "macOS";
  else if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("Linux")) os = "Linux";

  return os ? `${browser} on ${os}` : browser;
}

function initialsFor(name?: string, email?: string): string {
  const src = (name || email || "SY").trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AuditTab({ onError }: { onError: (msg: string) => void }) {
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [resourceFilter, setResourceFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditLogRecord | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setOffset(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const buildAuditQuery = useCallback(() => {
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String(offset),
    });
    if (resourceFilter) params.set("resource_type", resourceFilter);
    if (debouncedQuery) params.set("q", debouncedQuery);
    return `audit-logs?${params.toString()}`;
  }, [offset, resourceFilter, debouncedQuery]);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi<{
        audit_logs: AuditLogRecord[];
        total?: number;
      }>(buildAuditQuery());

      const rows = res.audit_logs ?? [];
      setAuditLogs(rows);
      setTotal(typeof res.total === "number" ? res.total : rows.length);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  }, [buildAuditQuery, onError]);

  useEffect(() => {
    let active = true;
    adminApi<{
      audit_logs: AuditLogRecord[];
      total?: number;
    }>(buildAuditQuery())
      .then((res) => {
        if (!active) return;
        const rows = res.audit_logs ?? [];
        setAuditLogs(rows);
        setTotal(typeof res.total === "number" ? res.total : rows.length);
      })
      .catch((err) => {
        if (!active) return;
        onError(
          err instanceof Error ? err.message : "Failed to load audit logs."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildAuditQuery, onError]);

  const stats = useMemo(() => {
    const actors = new Set<string>();
    let securityCount = 0;
    for (const log of auditLogs) {
      actors.add(log.actor_email || log.actor_id || "system");
      if (
        log.resource_type === "user" ||
        log.resource_type === "site_setting" ||
        log.action.includes("auth") ||
        log.action.includes("role")
      ) {
        securityCount += 1;
      }
    }
    return {
      totalEvents: total,
      windowCount: auditLogs.length,
      uniqueActors: actors.size,
      securityCount,
    };
  }, [auditLogs, total]);

  const handleExportCSV = () => {
    const header = [
      "id",
      "created_at",
      "actor_name",
      "actor_email",
      "actor_role",
      "action",
      "resource_type",
      "resource_id",
      "ip_address",
      "changes",
    ];
    const escape = (v: unknown) => {
      const str = typeof v === "string" ? v : JSON.stringify(v ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };
    const lines = [
      header.join(","),
      ...auditLogs.map((l) =>
        [
          l.id,
          l.created_at,
          l.actor_name || "",
          l.actor_email || "",
          l.actor_role || "",
          l.action,
          l.resource_type,
          l.resource_id,
          l.ip_address || "",
          l.changes ? JSON.stringify(l.changes) : "",
        ]
          .map(escape)
          .join(",")
      ),
    ];
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(
      `0906-audit-trail-${stamp}.csv`,
      lines.join("\n"),
      "text/csv;charset=utf-8"
    );
  };

  const handleExportJSON = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(
      `0906-audit-trail-${stamp}.json`,
      JSON.stringify(auditLogs, null, 2),
      "application/json"
    );
  };

  const handleCopyPayload = async () => {
    if (!selectedLog) return;
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(selectedLog, null, 2)
      );
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const showingStart = total === 0 ? 0 : offset + 1;
  const showingEnd = Math.min(offset + auditLogs.length, total);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Matching Events
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {stats.totalEvents.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Complete activity history
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Current Page
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {stats.windowCount}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Events in active inspection window
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Active Actors
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {stats.uniqueActors}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Distinct principals in view
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Governance &amp; Security
          </p>
          <p className="mt-2 text-2xl font-semibold text-signal">
            {stats.securityCount}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Access, RBAC &amp; policy mutations
          </p>
        </div>
      </div>

      {/* Main Console Card */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-col gap-4 border-b border-line p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-light">
                Immutable Audit Trail
              </h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                Verified
              </span>
            </div>
            <p className="mt-1 text-xs text-light-muted">
              Timestamped record of team, billing, and security activity across
              0906 Technologies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void loadLogs()}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleExportCSV}
              disabled={auditLogs.length === 0}
            >
              Export CSV
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleExportJSON}
              disabled={auditLogs.length === 0}
            >
              Export JSON
            </Button>
          </div>
        </div>

        {/* Search & Resource Filters */}
        <div className="flex flex-col gap-3 border-b border-line bg-canvas/40 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {RESOURCE_FILTERS.map((f) => {
              const active = resourceFilter === f.id;
              return (
                <button
                  key={f.id || "all"}
                  type="button"
                  onClick={() => {
                    setResourceFilter(f.id);
                    setOffset(0);
                  }}
                  className={cn(
                    "cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-signal bg-signal-soft text-signal"
                      : "border-line bg-surface text-light-muted hover:border-line-strong hover:text-light"
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search actor, action, ID, or IP..."
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-canvas font-mono text-[11px] uppercase tracking-wider text-light-muted">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Resource</th>
                <th className="px-5 py-3">Network</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading && auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-light-muted"
                  >
                    Loading immutable audit ledger...
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-xs text-light-muted"
                  >
                    No audit events match the current filter.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => {
                  const actorLabel =
                    log.actor_name ||
                    log.actor_email ||
                    (log.actor_id ? log.actor_id.slice(0, 8) : "System");
                  return (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-hover-surface/45"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-light-muted">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-canvas font-mono text-[10px] font-semibold text-light">
                            {initialsFor(log.actor_name, log.actor_email)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-light">
                              {actorLabel}
                            </p>
                            {log.actor_email && (
                              <p className="truncate font-mono text-[10px] text-light-muted">
                                {log.actor_email}
                                {log.actor_role ? ` • ${log.actor_role}` : ""}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium",
                            formatActionTone(log.action)
                          )}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-light">
                        <span className="text-light-muted">
                          {log.resource_type}:
                        </span>
                        <span title={log.resource_id}>
                          {log.resource_id.length > 18
                            ? `${log.resource_id.slice(0, 18)}…`
                            : log.resource_id}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-light-muted">
                        <div>{log.ip_address || "—"}</div>
                        <div className="text-[10px] opacity-80">
                          {summarizeUserAgent(log.user_agent)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setCopiedPayload(false);
                            setSelectedLog(log);
                          }}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col gap-3 border-t border-line px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] text-light-muted">
            Showing {showingStart}–{showingEnd} of {total.toLocaleString()}{" "}
            events
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={offset === 0 || loading}
              onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={offset + PAGE_SIZE >= total || loading}
              onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      </section>

      {/* Forensic Event Inspector Modal */}
      <PortalModal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        eyebrow="Activity Record"
        title="Activity Details"
        description={
          selectedLog
            ? `${formatHumanAction(selectedLog.action)} • ${new Date(selectedLog.created_at).toLocaleString()}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-canvas p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  Performed By
                </p>
                <p className="mt-1 text-xs font-semibold text-light">
                  {selectedLog.actor_name ||
                    selectedLog.actor_email ||
                    "System"}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-light-muted">
                  {selectedLog.actor_email || selectedLog.actor_id || "—"}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  Record
                </p>
                <p className="mt-1 text-xs font-semibold text-light">
                  {formatHumanAction(selectedLog.resource_type)}
                </p>
                <p className="mt-0.5 break-all font-mono text-[11px] text-light-muted">
                  {selectedLog.resource_id}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  IP Address
                </p>
                <p className="mt-1 font-mono text-xs text-light">
                  {selectedLog.ip_address || "Unavailable"}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  Reference ID
                </p>
                <p className="mt-1 break-all font-mono text-[11px] text-light">
                  {selectedLog.id}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Browser &amp; Device
              </p>
              <p className="mt-1 text-xs text-light">
                {summarizeUserAgent(selectedLog.user_agent)}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Change Details
              </p>
              {selectedLog.changes &&
              Object.keys(selectedLog.changes).length > 0 ? (
                <dl className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface">
                  {Object.entries(selectedLog.changes).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex flex-col gap-0.5 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <dt className="text-[11px] font-medium text-light-muted">
                        {formatHumanAction(k)}
                      </dt>
                      <dd className="text-xs font-medium text-light">
                        {typeof v === "string"
                          ? formatHumanAction(v)
                          : JSON.stringify(v)}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-xs text-light-muted">
                  No additional details recorded.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void handleCopyPayload()}
              >
                {copiedPayload ? "Copied" : "Copy Details"}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </PortalModal>
    </div>
  );
}
