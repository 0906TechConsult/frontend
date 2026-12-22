"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import type {
  ClientOnboardingRecord,
  FinancialRecord,
  Inquiry,
  OnboardingStatus,
  SubscriberRecord,
  UserRole,
} from "@/lib/api/types";
import { formatMoney, formatMultiCurrencyTotal } from "@/lib/currency";
import { adminApi, STATUS_BADGE } from "./portalApi";
import {
  EmptyStateIllustration,
  RevenueTrendChart,
  SectorDonutChart,
} from "./PortalCharts";
import type { PortalTab } from "./PortalDashboard";
import { ConfirmActionModal } from "./PortalModal";

interface OverviewTabProps {
  userRole: UserRole;
  onNavigate: (tab: PortalTab) => void;
  onError: (msg: string) => void;
}

export function OverviewTab({
  userRole,
  onNavigate,
  onError,
}: OverviewTabProps) {
  const isAdmin = userRole === "super_admin" || userRole === "admin";
  const canManageClients = isAdmin || userRole === "account_manager";
  const canViewMarketing = isAdmin || userRole === "account_manager";

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] =
    useState<ClientOnboardingRecord | null>(null);
  const [deletingClient, setDeletingClient] = useState(false);

  const handleQuickOnboardingStatus = async (
    id: string,
    status: OnboardingStatus
  ) => {
    try {
      const updated = await adminApi<ClientOnboardingRecord>(
        `onboarding/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setOnboardings((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to update client status."
      );
    }
  };

  const handleConfirmDeleteClient = async () => {
    if (!deleteTarget) return;
    setDeletingClient(true);
    try {
      await adminApi(`onboarding/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setOnboardings((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id)
      );
      setDeleteTarget(null);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to delete client record."
      );
    } finally {
      setDeletingClient(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [inqRes, obRes, subRes, finRes] = await Promise.all([
          adminApi<{ inquiries: Inquiry[] }>("inquiries"),
          canManageClients
            ? adminApi<{ onboardings: ClientOnboardingRecord[] }>("onboarding")
            : Promise.resolve({ onboardings: [] }),
          canViewMarketing
            ? adminApi<{ subscribers: SubscriberRecord[] }>(
                "subscribers?limit=100"
              )
            : Promise.resolve({ subscribers: [] }),
          isAdmin
            ? adminApi<{ financials: FinancialRecord[] }>("financials")
            : Promise.resolve({ financials: [] }),
        ]);

        if (active) {
          setInquiries(inqRes.inquiries ?? []);
          setOnboardings(obRes.onboardings ?? []);
          setSubscribers(subRes.subscribers ?? []);
          setFinancials(finRes.financials ?? []);
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load workspace overview."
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
  }, [canManageClients, canViewMarketing, isAdmin, onError]);

  const paidRevenueDisplay = useMemo(
    () =>
      formatMultiCurrencyTotal(financials.filter((f) => f.status === "paid")),
    [financials]
  );

  const revenueChart = useMemo(
    () =>
      financials.slice(0, 4).map((f) => ({
        label: f.client_name.split(" ")[0] || f.invoice_number,
        paid: f.status === "paid" ? f.amount_cents / 100 : 0,
        pending: f.status !== "paid" ? f.amount_cents / 100 : 0,
      })),
    [financials]
  );

  const sectorBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ob of onboardings) {
      const ind = ob.industry || "General";
      counts.set(ind, (counts.get(ind) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([label, value]) => ({
      label,
      value,
      displayValue: `${value} ${value === 1 ? "client" : "clients"}`,
      accent: "bg-signal",
    }));
  }, [onboardings]);

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;
  const reviewingInquiriesCount = inquiries.filter(
    (i) => i.status === "reviewing"
  ).length;

  const metrics = useMemo(() => {
    if (isAdmin) {
      return [
        {
          label: "Collected Revenue",
          value: loading ? "—" : paidRevenueDisplay,
          sub: `${financials.filter((f) => f.status === "pending").length} pending invoice(s)`,
          tab: "financials" as const,
        },
        {
          label: "Active Clients",
          value: loading ? "—" : String(onboardings.length),
          sub: `${onboardings.filter((o) => o.status === "active").length} active engagements`,
          tab: "onboarding" as const,
        },
        {
          label: "Open Inquiries",
          value: loading ? "—" : String(inquiries.length),
          sub: `${newInquiriesCount} awaiting triage`,
          tab: "inquiries" as const,
        },
        {
          label: "Marketing Audience",
          value: loading ? "—" : String(subscribers.length),
          sub: "Subscribed contacts",
          tab: "marketing" as const,
        },
      ];
    }

    if (userRole === "account_manager") {
      return [
        {
          label: "Active Clients",
          value: loading ? "—" : String(onboardings.length),
          sub: `${onboardings.filter((o) => o.status === "active").length} active engagements`,
          tab: "onboarding" as const,
        },
        {
          label: "Open Inquiries",
          value: loading ? "—" : String(inquiries.length),
          sub: `${newInquiriesCount} awaiting triage`,
          tab: "inquiries" as const,
        },
        {
          label: "Marketing Audience",
          value: loading ? "—" : String(subscribers.length),
          sub: "Subscribed contacts",
          tab: "marketing" as const,
        },
        {
          label: "Live Support",
          value: "Active",
          sub: "Client chat & WhatsApp desk",
          tab: "support" as const,
        },
      ];
    }

    return [
      {
        label: "Open Inquiries",
        value: loading ? "—" : String(inquiries.length),
        sub: `${newInquiriesCount} new submission(s)`,
        tab: "inquiries" as const,
      },
      {
        label: "In Review",
        value: loading ? "—" : String(reviewingInquiriesCount),
        sub: "Active triage queue",
        tab: "inquiries" as const,
      },
      {
        label: "Resolved",
        value: loading
          ? "—"
          : String(
              inquiries.filter(
                (i) => i.status === "contacted" || i.status === "archived"
              ).length
            ),
        sub: "Completed follow-ups",
        tab: "inquiries" as const,
      },
      {
        label: "Live Support",
        value: "Active",
        sub: "Open real-time support desk",
        tab: "support" as const,
      },
    ];
  }, [
    financials,
    inquiries,
    isAdmin,
    loading,
    newInquiriesCount,
    onboardings,
    paidRevenueDisplay,
    reviewingInquiriesCount,
    subscribers.length,
    userRole,
  ]);

  return (
    <div className="space-y-6">
      {/* Role-Tailored KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <button
            key={metric.label}
            type="button"
            onClick={() => onNavigate(metric.tab)}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-signal/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
                {metric.label}
              </span>
              <ArrowRightIcon className="h-3.5 w-3.5 text-light-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-signal" />
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-light sm:text-3xl">
              {metric.value}
            </p>
            <p className="mt-1 font-mono text-[11px] text-emerald">
              {metric.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Live Graphs Row */}
      {(isAdmin || canManageClients) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {isAdmin && (
            <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-light">
                    Revenue &amp; Cashflow Overview
                  </h2>
                  <p className="text-xs text-light-muted">
                    Settled vs. pending billing across active client
                    engagements.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("financials")}
                  className="cursor-pointer font-mono text-xs text-signal hover:underline"
                >
                  Open Financials &rarr;
                </button>
              </div>
              {revenueChart.length > 0 ? (
                <RevenueTrendChart data={revenueChart} />
              ) : (
                <EmptyStateIllustration
                  title="No billing records yet"
                  description="Issued invoices and settled milestones will appear here with real-time collection analytics."
                />
              )}
            </section>
          )}

          <section
            className={`rounded-2xl border border-line bg-surface p-6 ${isAdmin ? "lg:col-span-5" : "lg:col-span-12"}`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-light">
                  Client Sector Mix
                </h2>
                <p className="text-xs text-light-muted">
                  Portfolio distribution across industries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("reports")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                Full Reports &rarr;
              </button>
            </div>
            {sectorBreakdown.length > 0 ? (
              <SectorDonutChart
                items={sectorBreakdown}
                centerLabel="Clients"
              />
            ) : (
              <EmptyStateIllustration
                title="No client sectors recorded"
                description="Register client organizations in Onboarding to visualize sector distribution."
              />
            )}
          </section>
        </div>
      )}

      {/* Role-Based Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-light">
            Quick Operations
          </h2>
          <p className="mt-0.5 text-xs text-light-muted">
            {isAdmin
              ? "Register clients, issue milestone invoices, dispatch email campaigns, or review inquiries."
              : canManageClients
                ? "Register new clients, launch email campaigns, or respond to live support."
                : "Respond to live customer conversations and triage incoming inquiries."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {canManageClients && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
              onClick={() => onNavigate("onboarding")}
            >
              Register Client
            </Button>
          )}
          {isAdmin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("financials")}
            >
              New Invoice
            </Button>
          )}
          {canViewMarketing && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onNavigate("marketing")}
            >
              Send Campaign
            </Button>
          )}
          <Button
            type="button"
            variant={canManageClients ? "outline" : "primary"}
            size="sm"
            onClick={() => onNavigate("support")}
          >
            Live Support
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigate("inquiries")}
          >
            View Inquiries
          </Button>
        </div>
      </div>

      {/* Role-Tailored Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {canManageClients && (
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-sm font-semibold text-light">
                Active Client Accounts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("onboarding")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                Manage &rarr;
              </button>
            </div>
            {onboardings.length === 0 ? (
              <p className="py-8 text-center text-xs text-light-muted">
                No clients registered yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {onboardings.slice(0, 4).map((ob) => (
                  <li
                    key={ob.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-light">
                        {ob.company_name}
                      </p>
                      <p className="truncate text-light-muted">
                        {ob.industry} • {ob.contact_email}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <select
                        aria-label={`Change status for ${ob.company_name}`}
                        value={ob.status}
                        onChange={(e) =>
                          void handleQuickOnboardingStatus(
                            ob.id,
                            e.target.value as OnboardingStatus
                          )
                        }
                        className="cursor-pointer rounded-full border border-signal/30 bg-signal-soft px-2.5 py-1 font-mono text-[10px] font-semibold text-signal uppercase focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ob)}
                        aria-label={`Delete ${ob.company_name}`}
                        className="cursor-pointer rounded-full border border-line px-2 py-1 font-mono text-[10px] text-light-muted transition-colors hover:border-rose-500/40 hover:text-rose-400"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {isAdmin ? (
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-sm font-semibold text-light">
                Recent Invoices
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("financials")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                View ledger &rarr;
              </button>
            </div>
            {financials.length === 0 ? (
              <p className="py-8 text-center text-xs text-light-muted">
                No invoices recorded yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {financials.slice(0, 4).map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-light">
                        {rec.client_name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-light-muted">
                        {rec.invoice_number} •{" "}
                        {formatMoney(rec.amount_cents, rec.currency)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald uppercase">
                      {rec.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section
            className={`rounded-2xl border border-line bg-surface p-5 sm:p-6 ${canManageClients ? "" : "lg:col-span-2"}`}
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-sm font-semibold text-light">
                Recent Inquiries
              </h3>
              <button
                type="button"
                onClick={() => onNavigate("inquiries")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                Open queue &rarr;
              </button>
            </div>
            {inquiries.length === 0 ? (
              <p className="py-8 text-center text-xs text-light-muted">
                No inquiries in queue.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {inquiries.slice(0, 5).map((inq) => (
                  <li
                    key={inq.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-light">
                        {inq.full_name}
                        {inq.company ? ` — ${inq.company}` : ""}
                      </p>
                      <p className="truncate font-mono text-[11px] text-light-muted">
                        {inq.email} • {inq.inquiry_type}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${STATUS_BADGE[inq.status]}`}
                    >
                      {inq.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <ConfirmActionModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteClient}
        loading={deletingClient}
        title={`Delete ${deleteTarget?.company_name ?? "client"}?`}
        description="This permanently removes the client onboarding record from the CRM database."
        confirmLabel="Delete Client"
        tone="danger"
      />
    </div>
  );
}
