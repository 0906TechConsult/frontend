"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ClientPortalStatus, PlatformStatus } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const STATUS_STYLE: Record<
  PlatformStatus,
  { badge: string; dot: string; label: string }
> = {
  healthy: {
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    dot: "bg-emerald-400",
    label: "Operational",
  },
  degraded: {
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    dot: "bg-amber-400",
    label: "Degraded Performance",
  },
  down: {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    dot: "bg-rose-400",
    label: "Service Interruption",
  },
  maintenance: {
    badge: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    dot: "bg-sky-400",
    label: "Scheduled Maintenance",
  },
};

export function ClientTransparencyView({ token }: { token: string }) {
  const [data, setData] = useState<ClientPortalStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/client-portal/${encodeURIComponent(token)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const payload = (await res.json()) as ClientPortalStatus & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(
            payload.error || "Unable to verify transparency portal link."
          );
        }
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load transparency portal."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20">
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
            0906 Technologies • Client Transparency Portal
          </p>
          <p className="mt-3 text-sm text-light">
            Loading live platform health and 30-day service metrics...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="font-mono text-[11px] uppercase tracking-widest text-rose-400">
            Access Unavailable
          </p>
          <h1 className="mt-2 text-xl font-semibold text-light">
            Client Transparency Portal Not Found
          </h1>
          <p className="mt-2 text-xs text-light-muted">
            {error ||
              "This transparency link may have expired or been rotated by your account manager."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/contact">
              <Button type="button" variant="primary" size="sm">
                Contact 0906 Support
              </Button>
            </Link>
            <Link href="/">
              <Button type="button" variant="secondary" size="sm">
                Return Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const st = STATUS_STYLE[data.status] ?? STATUS_STYLE.healthy;
  const s30 = data.summary_30_day;
  const totalStorageGB = (
    (s30.database_storage_mb + s30.media_storage_mb) /
    1024
  ).toFixed(2);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:py-14">
      {/* Top Status Hero */}
      <header className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
              0906 Technologies • Client Transparency Portal
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              {data.client_name}
            </h1>
            <a
              href={data.platform_url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-mono text-xs text-light-muted underline decoration-line hover:text-signal"
            >
              {data.platform_url}
            </a>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-medium",
                st.badge
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", st.dot)} />
              {st.label}
            </span>
            <p className="font-mono text-xs text-light-muted">
              30-Day Availability:{" "}
              <span className="font-semibold text-light">
                {data.availability_30_day_pct.toFixed(2)}%
              </span>
            </p>
          </div>
        </div>

        <p className="mt-5 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-light">
          {data.status_summary}
        </p>

        {data.active_subscription &&
          (data.active_subscription.status === "past_due" ||
            data.active_subscription.status === "grace_period" ||
            data.active_subscription.status === "paused") && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 text-xs text-amber-300 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <strong className="font-semibold uppercase tracking-wide">
                  Care Plan Renewal Notice ({data.active_subscription.status.replace("_", " ")})
                </strong>
                <p className="mt-1 opacity-90">
                  Your public website stays 100% online. Renew via Paystack,
                  Stripe, or bank transfer to keep all managed add-ons active
                  without interruption.
                </p>
              </div>
              <Link href="/contact" className="shrink-0">
                <Button type="button" variant="primary" size="sm">
                  Renew Care Plan &rarr;
                </Button>
              </Link>
            </div>
          )}
      </header>

      {/* Plain-English 30-Day Resource & Value Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Customer Requests Served
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {s30.customer_requests_served.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Last 30 days • {s30.data_consumed_gb.toFixed(2)} GB bandwidth
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Automated Daily Backups
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {s30.daily_backups_completed}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            {totalStorageGB} GB protected (database + media)
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Engineering Care &amp; Emails
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {s30.engineering_care_hours.toFixed(1)} hrs
          </p>
          <p className="mt-1 text-xs text-light-muted">
            {s30.emails_delivered.toLocaleString()} transactional emails •{" "}
            {s30.incidents_resolved} resolved
          </p>
        </div>
      </section>

      {/* Active Subscription + Recent Care Updates */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-light">
            Active Care Plan
          </h2>
          {data.active_subscription ? (
            <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase text-light-muted">
                  Status
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400">
                  {data.active_subscription.status.replace("_", " ")}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-light-muted">Billing Gateway</span>
                <span className="font-mono uppercase text-light">
                  {data.active_subscription.gateway}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-light-muted">Current Period Ends</span>
                <span className="font-mono text-light">
                  {new Date(
                    data.active_subscription.current_period_end
                  ).toLocaleDateString()}
                </span>
              </div>
              {data.active_subscription.enabled_features?.length > 0 && (
                <div className="border-t border-line pt-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Included Capabilities
                  </p>
                  <ul className="mt-2 space-y-1">
                    {data.active_subscription.enabled_features.map((feat) => (
                      <li key={feat} className="text-xs text-light">
                        ✓ {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
              Managed Care Plan details are coordinated directly with your
              account manager.
            </p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-light">
            Recent Engineering Care Updates
          </h2>
          {data.recent_care_updates.length === 0 ? (
            <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
              No recent manual engineering updates logged in this window.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recent_care_updates.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-line bg-canvas p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-light">
                      {log.title}
                    </span>
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-signal">
                      {log.category} • {log.hours_spent}h
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-light-muted">
                    {log.impact_summary}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-light-muted">
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Incidents & Monthly Reports */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-light">
            Incident &amp; Recovery History
          </h2>
          {data.recent_incidents.length === 0 ? (
            <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
              Zero incidents recorded. All systems operating normally.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recent_incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-xl border border-line bg-canvas p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-light">
                      {inc.ticket_number} — {inc.title}
                    </span>
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-light-muted">
                      {inc.severity} • {inc.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-light-muted">{inc.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-sm font-semibold text-light">
            Monthly Executive Reports
          </h2>
          {data.recent_reports.length === 0 ? (
            <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
              Monthly PDF summaries will appear here once generated.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recent_reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas p-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-light">
                      {rep.summary?.period_label ||
                        `${new Date(rep.period_start).toLocaleDateString()} – ${new Date(rep.period_end).toLocaleDateString()}`}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-light-muted">
                      Availability:{" "}
                      {rep.summary?.availability_pct?.toFixed(2) ?? "100.00"}%
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400">
                    {rep.sent_at ? "Delivered" : "Archived"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
