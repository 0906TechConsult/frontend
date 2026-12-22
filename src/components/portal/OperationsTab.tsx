"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  ClientReport,
  ClientSubscription,
  CreatePlatformResult,
  IncidentTicket,
  ManagedPlatform,
  PlatformStatus,
  SubscriptionPlan,
  UserRole,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { validateStrictEmail } from "@/lib/validation";
import { adminApi } from "./portalApi";
import { EmailTokenCheckoutCard } from "./EmailTokenCheckoutCard";
import { PortalModal } from "./PortalModal";

type OpsSubTab = "platforms" | "incidents" | "subscriptions" | "reports";

const PLATFORM_STATUS_BADGE: Record<PlatformStatus, string> = {
  healthy: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  degraded: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  down: "border-rose-500/30 bg-rose-500/10 text-rose-400",
  maintenance: "border-sky-500/30 bg-sky-500/10 text-sky-400",
};

export function OperationsTab({
  userRole,
  onError,
  onSuccess,
}: {
  userRole: UserRole;
  onError: (msg: string) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<OpsSubTab>("platforms");
  const [loading, setLoading] = useState(true);

  const [platforms, setPlatforms] = useState<ManagedPlatform[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<ClientSubscription[]>([]);
  const [incidents, setIncidents] = useState<IncidentTicket[]>([]);
  const [incidentFilter, setIncidentFilter] = useState("");
  const [incidentPlatformFilter, setIncidentPlatformFilter] = useState("");

  // Register Platform Modal
  const [platformModalOpen, setPlatformModalOpen] = useState(false);
  const [platClientName, setPlatClientName] = useState("");
  const [platBaseUrl, setPlatBaseUrl] = useState("https://");
  const [platHealthPath, setPlatHealthPath] = useState("/healthz");
  const [platInterval, setPlatInterval] = useState(60);
  const [platAlerts, setPlatAlerts] = useState("");
  const [savingPlatform, setSavingPlatform] = useState(false);
  const [createdPortalLink, setCreatedPortalLink] = useState<string | null>(
    null
  );
  const [copiedPortalLink, setCopiedPortalLink] = useState(false);
  const [inspectPlatform, setInspectPlatform] =
    useState<ManagedPlatform | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Work Log Modal
  const [workLogModalOpen, setWorkLogModalOpen] = useState(false);
  const [wlPlatformId, setWlPlatformId] = useState("");
  const [wlCategory, setWlCategory] = useState("maintenance");
  const [wlTitle, setWlTitle] = useState("");
  const [wlSummary, setWlSummary] = useState("");
  const [wlHours, setWlHours] = useState("1.5");
  const [wlVisible, setWlVisible] = useState(true);
  const [savingWorkLog, setSavingWorkLog] = useState(false);

  // Plan Modal (Admin / Super Admin)
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planName, setPlanName] = useState("");
  const [planSlug, setPlanSlug] = useState("");
  const [planCurrency, setPlanCurrency] = useState("NGN");
  const [planAmount, setPlanAmount] = useState("150000");
  const [planInterval, setPlanInterval] = useState("monthly");
  const [planFeatures, setPlanFeatures] = useState(
    "24/7 Uptime Monitoring, Daily Backups, Monthly Executive PDF Report"
  );
  const [savingPlan, setSavingPlan] = useState(false);

  // Assign Subscription Modal
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subClientName, setSubClientName] = useState("");
  const [subClientEmail, setSubClientEmail] = useState("");
  const [subPlanId, setSubPlanId] = useState("");
  const [subPlatformId, setSubPlatformId] = useState("");
  const [subGateway, setSubGateway] = useState("paystack");
  const [savingSub, setSavingSub] = useState(false);

  // Report Generator
  const [repPlatformId, setRepPlatformId] = useState("");
  const [repClientEmail, setRepClientEmail] = useState("");
  const [repStart, setRepStart] = useState("");
  const [repEnd, setRepEnd] = useState("");
  const [repSendEmail, setRepSendEmail] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [generatedReports, setGeneratedReports] = useState<ClientReport[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const isStrictAdmin = userRole === "super_admin" || userRole === "admin";

  const applyAllData = useCallback(
    (
      platRes: { platforms?: ManagedPlatform[] },
      planRes: { plans?: SubscriptionPlan[] },
      subRes: { subscriptions?: ClientSubscription[] },
      incRes: { incidents?: IncidentTicket[] }
    ) => {
      const nextPlatforms = platRes.platforms ?? [];
      setPlatforms(nextPlatforms);
      setPlans(planRes.plans ?? []);
      setSubscriptions(subRes.subscriptions ?? []);
      setIncidents(incRes.incidents ?? []);
      if (nextPlatforms.length > 0) {
        setWlPlatformId((prev) => prev || nextPlatforms[0].id);
        setRepPlatformId((prev) => prev || nextPlatforms[0].id);
        setSubPlatformId((prev) => prev || nextPlatforms[0].id);
      }
    },
    []
  );

  const reloadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [platRes, planRes, subRes, incRes] = await Promise.all([
        adminApi<{ platforms: ManagedPlatform[] }>("platforms"),
        adminApi<{ plans: SubscriptionPlan[] }>("plans"),
        adminApi<{ subscriptions: ClientSubscription[] }>("subscriptions"),
        adminApi<{ incidents: IncidentTicket[] }>("incidents"),
      ]);
      applyAllData(platRes, planRes, subRes, incRes);
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Failed to load managed operations."
      );
    } finally {
      setLoading(false);
    }
  }, [applyAllData, onError]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi<{ platforms: ManagedPlatform[] }>("platforms"),
      adminApi<{ plans: SubscriptionPlan[] }>("plans"),
      adminApi<{ subscriptions: ClientSubscription[] }>("subscriptions"),
      adminApi<{ incidents: IncidentTicket[] }>("incidents"),
    ])
      .then(([platRes, planRes, subRes, incRes]) => {
        if (!active) return;
        applyAllData(platRes, planRes, subRes, incRes);
      })
      .catch((err) => {
        if (!active) return;
        onError(
          err instanceof Error
            ? err.message
            : "Failed to load managed operations."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyAllData, onError]);

  const stats = useMemo(() => {
    const healthyCount = platforms.filter((p) => p.status === "healthy").length;
    const openIncidents = incidents.filter(
      (i) => i.status !== "resolved"
    ).length;
    const activeSubs = subscriptions.filter(
      (s) => s.status === "active" || s.status === "trialing"
    ).length;
    return {
      totalPlatforms: platforms.length,
      healthyCount,
      openIncidents,
      activeSubs,
    };
  }, [platforms, incidents, subscriptions]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((i) => {
      if (incidentFilter && i.status !== incidentFilter) return false;
      if (incidentPlatformFilter && i.platform_id !== incidentPlatformFilter) {
        return false;
      }
      return true;
    });
  }, [incidents, incidentFilter, incidentPlatformFilter]);

  const platformNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of platforms) map.set(p.id, p.client_name);
    return map;
  }, [platforms]);

  const handleCreatePlatform = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platClientName.trim()) {
      onError("Client name is required.");
      return;
    }
    if (
      !platBaseUrl.startsWith("https://") &&
      !platBaseUrl.startsWith("http://")
    ) {
      onError("Base URL must start with https:// or http://.");
      return;
    }
    const alertEmails = platAlerts
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    for (const em of alertEmails) {
      const err = validateStrictEmail(em);
      if (err) {
        onError(`Alert email invalid (${em}): ${err}`);
        return;
      }
    }

    setSavingPlatform(true);
    try {
      const res = await adminApi<CreatePlatformResult>("platforms", {
        method: "POST",
        body: JSON.stringify({
          client_name: platClientName.trim(),
          base_url: platBaseUrl.trim(),
          health_path: platHealthPath.trim() || "/healthz",
          probe_interval_sec: platInterval,
          alert_emails: alertEmails,
        }),
      });
      const portalUrl = `${window.location.origin}/client-portal/${res.portal_token}`;
      setCreatedPortalLink(portalUrl);
      setCopiedPortalLink(false);
      setPlatClientName("");
      setPlatBaseUrl("https://");
      setPlatAlerts("");
      await reloadAll();
      onSuccess?.(`Registered ${res.platform.client_name} for monitoring.`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to register platform."
      );
    } finally {
      setSavingPlatform(false);
    }
  };

  const handleCreateWorkLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wlPlatformId || !wlTitle.trim() || !wlSummary.trim()) {
      onError("Platform, title, and impact summary are required.");
      return;
    }
    setSavingWorkLog(true);
    try {
      await adminApi("work-logs", {
        method: "POST",
        body: JSON.stringify({
          platform_id: wlPlatformId,
          category: wlCategory,
          title: wlTitle.trim(),
          impact_summary: wlSummary.trim(),
          hours_spent: Number(wlHours) || 0,
          is_client_visible: wlVisible,
        }),
      });
      setWorkLogModalOpen(false);
      setWlTitle("");
      setWlSummary("");
      onSuccess?.("Engineering care log recorded.");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to log engineering care."
      );
    } finally {
      setSavingWorkLog(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountMajor = Number(planAmount);
    if (!planName.trim() || !planSlug.trim() || Number.isNaN(amountMajor)) {
      onError("Plan name, slug, and valid amount are required.");
      return;
    }
    setSavingPlan(true);
    try {
      await adminApi("plans", {
        method: "POST",
        body: JSON.stringify({
          name: planName.trim(),
          slug: planSlug.trim().toLowerCase(),
          currency: planCurrency,
          amount_cents: Math.round(amountMajor * 100),
          billing_interval: planInterval,
          features: planFeatures
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean),
        }),
      });
      setPlanModalOpen(false);
      setPlanName("");
      setPlanSlug("");
      await reloadAll();
      onSuccess?.("Subscription plan created.");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to create plan.");
    } finally {
      setSavingPlan(false);
    }
  };

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateStrictEmail(subClientEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    if (!subClientName.trim()) {
      onError("Client name is required.");
      return;
    }
    setSavingSub(true);
    try {
      const selectedPlan = plans.find((p) => p.id === subPlanId);
      await adminApi("subscriptions", {
        method: "POST",
        body: JSON.stringify({
          client_name: subClientName.trim(),
          client_email: subClientEmail.trim().toLowerCase(),
          plan_id: subPlanId || null,
          platform_id: subPlatformId || null,
          gateway: subGateway,
          enabled_features: selectedPlan?.features ?? [],
        }),
      });
      setSubModalOpen(false);
      setSubClientName("");
      setSubClientEmail("");
      await reloadAll();
      onSuccess?.("Client subscription activated.");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to assign subscription."
      );
    } finally {
      setSavingSub(false);
    }
  };

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repPlatformId) {
      onError("Select a managed platform first.");
      return;
    }
    const emailErr = validateStrictEmail(repClientEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    setGeneratingReport(true);
    try {
      const report = await adminApi<ClientReport>("reports/generate", {
        method: "POST",
        body: JSON.stringify({
          platform_id: repPlatformId,
          client_email: repClientEmail.trim().toLowerCase(),
          period_start: repStart || undefined,
          period_end: repEnd || undefined,
          send_email: repSendEmail,
        }),
      });
      setGeneratedReports((prev) => [report, ...prev]);
      onSuccess?.(
        repSendEmail
          ? `Report generated and emailed to ${report.client_email}.`
          : "Executive PDF report generated."
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to generate report."
      );
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleOverrideSubStatus = async (subId: string, nextStatus: string) => {
    try {
      await adminApi(`subscriptions/${encodeURIComponent(subId)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await reloadAll();
      onSuccess?.(`Subscription status updated to ${nextStatus.replace("_", " ")}.`);
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Failed to update subscription status."
      );
    }
  };

  const handleDownloadReport = async (reportId: string) => {
    setDownloadingId(reportId);
    try {
      const res = await adminApi<{ download_url: string }>(
        `reports/${encodeURIComponent(reportId)}/download`
      );
      if (res.download_url) {
        window.open(res.download_url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to fetch report PDF URL."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Managed Platforms
          </p>
          <p className="mt-2 text-2xl font-semibold text-light">
            {stats.totalPlatforms}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Monitored production endpoints
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Healthy Systems
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {stats.healthyCount}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Passing live telemetry probes
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Open Incidents
          </p>
          <p
            className={cn(
              "mt-2 text-2xl font-semibold",
              stats.openIncidents > 0 ? "text-amber-400" : "text-light"
            )}
          >
            {stats.openIncidents}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Active alerts &amp; investigations
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
            Active Subscriptions
          </p>
          <p className="mt-2 text-2xl font-semibold text-signal">
            {stats.activeSubs}
          </p>
          <p className="mt-1 text-xs text-light-muted">
            Recurring client care retainers
          </p>
        </div>
      </div>

      {/* Operations Sub-Navigation */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-canvas p-1">
          {(
            [
              { id: "platforms", label: "Platforms & Portals" },
              { id: "incidents", label: "Incidents & Care Logs" },
              { id: "subscriptions", label: "Plans & Subscriptions" },
              { id: "reports", label: "Executive PDF Reports" },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-signal text-white"
                    : "text-light-muted hover:text-light"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void reloadAll()}
            disabled={loading}
          >
            {loading ? "Syncing..." : "Refresh"}
          </Button>
          {subTab === "platforms" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setCreatedPortalLink(null);
                setPlatformModalOpen(true);
              }}
            >
              + Register Platform
            </Button>
          )}
          {subTab === "incidents" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setWorkLogModalOpen(true)}
              disabled={platforms.length === 0}
            >
              + Log Engineering Care
            </Button>
          )}
          {subTab === "subscriptions" && (
            <>
              {isStrictAdmin && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPlanModalOpen(true)}
                >
                  + New Plan
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setSubModalOpen(true)}
              >
                + Assign Subscription
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Sub-tab 1: Platforms */}
      {subTab === "platforms" && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas font-mono text-[11px] uppercase tracking-wider text-light-muted">
                <tr>
                  <th className="px-5 py-3">Client Platform</th>
                  <th className="px-5 py-3">Endpoint</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Uptime</th>
                  <th className="px-5 py-3">Probe</th>
                  <th className="px-5 py-3">Last Checked</th>
                  <th className="px-5 py-3 text-right">Integration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {platforms.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-xs text-light-muted"
                    >
                      No managed platforms registered yet. Click{" "}
                      <strong>+ Register Platform</strong> to onboard a client
                      environment and issue a Client Transparency Portal link.
                    </td>
                  </tr>
                ) : (
                  platforms.map((p) => (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-hover-surface/40"
                    >
                      <td className="px-5 py-3.5 font-medium text-light">
                        {p.client_name}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-light-muted">
                        <a
                          href={p.base_url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-line hover:text-signal"
                        >
                          {p.base_url}
                        </a>
                        <span className="ml-1 opacity-70">{p.health_path}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                            PLATFORM_STATUS_BADGE[p.status] ??
                              PLATFORM_STATUS_BADGE.healthy
                          )}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-light">
                        {p.last_uptime_pct.toFixed(2)}%
                      </td>
                      <td className="px-5 py-3.5 font-mono text-light-muted">
                        Every {p.probe_interval_sec}s
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-light-muted">
                        {p.last_checked_at
                          ? new Date(p.last_checked_at).toLocaleString()
                          : "Awaiting probe"}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setCopiedSnippet(false);
                            setInspectPlatform(p);
                          }}
                        >
                          API Key &amp; Lock
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Sub-tab 2: Incidents */}
      {subTab === "incidents" && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h3 className="text-sm font-semibold text-light">
              Incident Tickets
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter incidents by live platform"
                value={incidentPlatformFilter}
                onChange={(e) => setIncidentPlatformFilter(e.target.value)}
                className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs text-light focus:border-signal focus:outline-none"
              >
                <option value="">All Live Platforms</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.client_name}
                  </option>
                ))}
              </select>
              <div className="flex gap-1.5">
                {["", "open", "investigating", "resolved"].map((st) => (
                  <button
                    key={st || "all"}
                    type="button"
                    onClick={() => setIncidentFilter(st)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2.5 py-1 text-xs capitalize",
                      incidentFilter === st
                        ? "border-signal bg-signal-soft text-signal"
                        : "border-line bg-canvas text-light-muted"
                    )}
                  >
                    {st || "All"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="divide-y divide-line">
            {filteredIncidents.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-light-muted">
                No incident tickets match this filter.
              </p>
            ) : (
              filteredIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-signal">
                        {inc.ticket_number}
                      </span>
                      <span className="text-xs font-semibold text-light">
                        {inc.title}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-light-muted">
                      {platformNameMap.get(inc.platform_id) || inc.platform_id}{" "}
                      • {inc.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
                    <span className="rounded-full border border-line px-2.5 py-0.5 text-light">
                      {inc.severity}
                    </span>
                    <span className="rounded-full border border-line px-2.5 py-0.5 text-light-muted">
                      {inc.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Sub-tab 3: Plans & Subscriptions */}
      {subTab === "subscriptions" && (
        <div className="space-y-6">
          <EmailTokenCheckoutCard
            platforms={platforms}
            onCheckout={(pack) => {
              void adminApi("approvals", {
                method: "POST",
                body: JSON.stringify({
                  action_type: "token_topup",
                  target_type: "managed_platform",
                  target_id: pack.platformId,
                  title: `${pack.platformName}: ${pack.label} — ${pack.tokens.toLocaleString()} email tokens ($${pack.priceUsd} / ₦${pack.priceNgn.toLocaleString()})`,
                  payload: pack,
                }),
              })
                .then(() => {
                  onSuccess?.(
                    `Token top-up submitted for ${pack.platformName}: ${pack.tokens.toLocaleString()} tokens ($${pack.priceUsd} USD / ₦${pack.priceNgn.toLocaleString()}). Pending CEO / MD approval.`
                  );
                })
                .catch((err) => {
                  onError(
                    err instanceof Error
                      ? err.message
                      : "Failed to submit token top-up request."
                  );
                });
            }}
          />
          <div className="grid gap-6 lg:grid-cols-3">
          <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
            <h3 className="text-sm font-semibold text-light">
              Care Plans ({plans.length})
            </h3>
            {plans.length === 0 ? (
              <p className="text-xs text-light-muted">
                No subscription plans configured yet.
              </p>
            ) : (
              plans.map((pl) => (
                <div
                  key={pl.id}
                  className="rounded-xl border border-line bg-canvas p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-light">
                      {pl.name}
                    </span>
                    <span className="font-mono text-xs text-signal">
                      {pl.currency} {(pl.amount_cents / 100).toLocaleString()}/
                      {pl.billing_interval}
                    </span>
                  </div>
                  {pl.features?.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-light-muted">
                      {pl.features.join(" • ")}
                    </p>
                  )}
                </div>
              ))
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-2">
            <div className="border-b border-line px-5 py-4">
              <h3 className="text-sm font-semibold text-light">
                Client Subscriptions ({subscriptions.length})
              </h3>
            </div>
            <div className="divide-y divide-line">
              {subscriptions.length === 0 ? (
                <p className="px-5 py-10 text-center text-xs text-light-muted">
                  No active client subscriptions yet.
                </p>
              ) : (
                subscriptions.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-light">
                        {s.client_name}
                      </p>
                      <p className="font-mono text-[11px] text-light-muted">
                        {s.client_email} • {s.gateway.toUpperCase()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-400">
                        {s.status.replace("_", " ")}
                      </span>
                      <span className="text-light-muted">
                        Ends{" "}
                        {new Date(s.current_period_end).toLocaleDateString()}
                      </span>
                      {isStrictAdmin && (
                        <select
                          aria-label={`Override status for ${s.client_name}`}
                          value={s.status}
                          onChange={(e) =>
                            void handleOverrideSubStatus(s.id, e.target.value)
                          }
                          className="rounded-lg border border-line bg-canvas px-2 py-1 text-[10px] uppercase text-light"
                        >
                          <option value="active">Active</option>
                          <option value="past_due">Past Due</option>
                          <option value="grace_period">Grace Period</option>
                          <option value="paused">Paused</option>
                          <option value="canceled">Canceled</option>
                        </select>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          </div>
        </div>
      )}

      {/* Sub-tab 4: Executive PDF Reports */}
      {subTab === "reports" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={(e) => void handleGenerateReport(e)}
            className="space-y-4 rounded-2xl border border-line bg-surface p-6"
          >
            <h3 className="text-sm font-semibold text-light">
              Generate Executive PDF Report
            </h3>
            <label className="block space-y-1.5">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Platform
              </span>
              <select
                value={repPlatformId}
                onChange={(e) => setRepPlatformId(e.target.value)}
                required
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="">Select platform...</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.client_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Recipient Email
              </span>
              <input
                type="email"
                value={repClientEmail}
                onChange={(e) => setRepClientEmail(e.target.value)}
                placeholder="executive@client.com"
                required
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase text-light-muted">
                  Period Start
                </span>
                <input
                  type="date"
                  value={repStart}
                  onChange={(e) => setRepStart(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase text-light-muted">
                  Period End
                </span>
                <input
                  type="date"
                  value={repEnd}
                  onChange={(e) => setRepEnd(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-light">
              <input
                type="checkbox"
                checked={repSendEmail}
                onChange={(e) => setRepSendEmail(e.target.checked)}
                className="h-4 w-4 accent-signal"
              />
              Email PDF report directly to client
            </label>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="w-full"
              disabled={generatingReport || platforms.length === 0}
            >
              {generatingReport ? "Generating PDF..." : "Generate Report"}
            </Button>
          </form>

          <section className="space-y-3 rounded-2xl border border-line bg-surface p-6 lg:col-span-2">
            <h3 className="text-sm font-semibold text-light">
              Generated Session Reports
            </h3>
            {generatedReports.length === 0 ? (
              <p className="rounded-xl border border-line bg-canvas p-6 text-center text-xs text-light-muted">
                Generate a report on the left to inspect its plain-English
                summary and download the branded S3 PDF.
              </p>
            ) : (
              generatedReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-light">
                      {rep.client_name} • {rep.summary?.period_label}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-light-muted">
                      Availability:{" "}
                      {rep.summary?.availability_pct?.toFixed(2) ?? "100.00"}% •{" "}
                      {rep.summary?.engineering_care_hours ?? 0}h care •{" "}
                      {rep.client_email}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={downloadingId === rep.id}
                    onClick={() => void handleDownloadReport(rep.id)}
                  >
                    {downloadingId === rep.id
                      ? "Preparing..."
                      : "Download PDF"}
                  </Button>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {/* Modal: Platform Integration & Retainer Lock Snippet */}
      <PortalModal
        open={Boolean(inspectPlatform)}
        onClose={() => setInspectPlatform(null)}
        eyebrow="Live Client Integration"
        title={
          inspectPlatform
            ? `License & Access Control — ${inspectPlatform.client_name}`
            : "License & Access Control"
        }
        description="Paste this endpoint check into your live client app to enforce retainer status and feature flags in real time."
        maxWidthClass="max-w-2xl"
      >
        {inspectPlatform && (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Platform ID
              </p>
              <p className="mt-1 break-all font-mono text-xs text-light">
                {inspectPlatform.id}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Signed License &amp; Lock Endpoint
              </p>
              <p className="mt-1 break-all font-mono text-xs text-signal">
                GET /api/v1/license/status?platform_id={inspectPlatform.id}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                Drop-in Next.js / TypeScript Check
              </p>
              <pre className="mt-2 max-h-48 overflow-auto rounded-lg border border-line bg-surface p-3 font-mono text-[11px] text-light">{`const res = await fetch("https://api.0906tech.com/api/v1/license/status?platform_id=${inspectPlatform.id}");
const license = await res.json();
// license.status: "active" | "past_due" | "grace_period" | "paused" | "canceled"
if (license.status === "paused" || license.status === "canceled") {
  // Show branded maintenance / retainer renewal screen
}`}</pre>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(
                    `GET /api/v1/license/status?platform_id=${inspectPlatform.id}`
                  );
                  setCopiedSnippet(true);
                }}
              >
                {copiedSnippet ? "Copied Endpoint" : "Copy Endpoint"}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setInspectPlatform(null)}
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </PortalModal>

      {/* Modal: Register Platform */}
      <PortalModal
        open={platformModalOpen}
        onClose={() => setPlatformModalOpen(false)}
        eyebrow="Managed Operations"
        title="Register Client Platform"
        description="Configure live uptime probing and generate a one-time Client Transparency Portal link."
      >
        {createdPortalLink ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
              Platform registered. Save this one-time Client Transparency Portal
              URL — it cannot be retrieved again after closing.
            </div>
            <div className="break-all rounded-xl border border-line bg-canvas p-3 font-mono text-xs text-light">
              {createdPortalLink}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(createdPortalLink);
                  setCopiedPortalLink(true);
                }}
              >
                {copiedPortalLink ? "Copied Link" : "Copy Link"}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setPlatformModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleCreatePlatform(e)}
            className="space-y-4"
          >
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Client Name
              </span>
              <input
                type="text"
                value={platClientName}
                onChange={(e) => setPlatClientName(e.target.value)}
                required
                placeholder="Dexta Africa"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Base URL
              </span>
              <input
                type="url"
                value={platBaseUrl}
                onChange={(e) => setPlatBaseUrl(e.target.value)}
                required
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-mono text-[11px] uppercase text-light-muted">
                  Health Path
                </span>
                <input
                  type="text"
                  value={platHealthPath}
                  onChange={(e) => setPlatHealthPath(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-[11px] uppercase text-light-muted">
                  Interval (sec)
                </span>
                <input
                  type="number"
                  min={15}
                  value={platInterval}
                  onChange={(e) => setPlatInterval(Number(e.target.value))}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Alert Emails (comma-separated)
              </span>
              <input
                type="text"
                value={platAlerts}
                onChange={(e) => setPlatAlerts(e.target.value)}
                placeholder="ops@client.com, tech@0906tech.com"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPlatformModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingPlatform}
              >
                {savingPlatform ? "Registering..." : "Register Platform"}
              </Button>
            </div>
          </form>
        )}
      </PortalModal>

      {/* Modal: Log Engineering Care */}
      <PortalModal
        open={workLogModalOpen}
        onClose={() => setWorkLogModalOpen(false)}
        eyebrow="Client Care Ledger"
        title="Log Engineering Care"
      >
        <form
          onSubmit={(e) => void handleCreateWorkLog(e)}
          className="space-y-4"
        >
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Platform
            </span>
            <select
              value={wlPlatformId}
              onChange={(e) => setWlPlatformId(e.target.value)}
              required
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            >
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.client_name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Category
              </span>
              <select
                value={wlCategory}
                onChange={(e) => setWlCategory(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="maintenance">Maintenance</option>
                <option value="security">Security</option>
                <option value="performance">Performance</option>
                <option value="feature">Feature</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Hours Spent
              </span>
              <input
                type="number"
                step="0.25"
                min="0"
                value={wlHours}
                onChange={(e) => setWlHours(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Title
            </span>
            <input
              type="text"
              value={wlTitle}
              onChange={(e) => setWlTitle(e.target.value)}
              required
              placeholder="Database index & TLS certificate renewal"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Plain-English Impact Summary
            </span>
            <textarea
              rows={3}
              value={wlSummary}
              onChange={(e) => setWlSummary(e.target.value)}
              required
              placeholder="Improved checkout response times by 35% and renewed SSL."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-light">
            <input
              type="checkbox"
              checked={wlVisible}
              onChange={(e) => setWlVisible(e.target.checked)}
              className="h-4 w-4 accent-signal"
            />
            Visible on Client Transparency Portal
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setWorkLogModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingWorkLog}
            >
              {savingWorkLog ? "Saving..." : "Save Work Log"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Create Plan */}
      <PortalModal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        eyebrow="Care Plans"
        title="Create Subscription Plan"
      >
        <form
          onSubmit={(e) => void handleCreatePlan(e)}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Plan Name
              </span>
              <input
                type="text"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                required
                placeholder="Enterprise Care"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Slug
              </span>
              <input
                type="text"
                value={planSlug}
                onChange={(e) => setPlanSlug(e.target.value)}
                required
                placeholder="enterprise-care"
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Currency
              </span>
              <select
                value={planCurrency}
                onChange={(e) => setPlanCurrency(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Amount
              </span>
              <input
                type="number"
                min="0"
                value={planAmount}
                onChange={(e) => setPlanAmount(e.target.value)}
                required
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Interval
              </span>
              <select
                value={planInterval}
                onChange={(e) => setPlanInterval(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Included Features (comma-separated)
            </span>
            <textarea
              rows={2}
              value={planFeatures}
              onChange={(e) => setPlanFeatures(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setPlanModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingPlan}
            >
              {savingPlan ? "Creating..." : "Create Plan"}
            </Button>
          </div>
        </form>
      </PortalModal>

      {/* Modal: Assign Subscription */}
      <PortalModal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        eyebrow="Recurring Billing"
        title="Assign Client Subscription"
      >
        <form
          onSubmit={(e) => void handleCreateSubscription(e)}
          className="space-y-4"
        >
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Client Name
            </span>
            <input
              type="text"
              value={subClientName}
              onChange={(e) => setSubClientName(e.target.value)}
              required
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Client Billing Email
            </span>
            <input
              type="email"
              value={subClientEmail}
              onChange={(e) => setSubClientEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Care Plan
              </span>
              <select
                value={subPlanId}
                onChange={(e) => setSubPlanId(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="">Custom / None</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-[11px] uppercase text-light-muted">
                Gateway
              </span>
              <select
                value={subGateway}
                onChange={(e) => setSubGateway(e.target.value)}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
              >
                <option value="paystack">Paystack</option>
                <option value="stripe">Stripe</option>
                <option value="manual">Manual / Invoice</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-mono text-[11px] uppercase text-light-muted">
              Linked Platform (optional)
            </span>
            <select
              value={subPlatformId}
              onChange={(e) => setSubPlatformId(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light"
            >
              <option value="">None</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.client_name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSubModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingSub}
            >
              {savingSub ? "Assigning..." : "Assign Subscription"}
            </Button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
