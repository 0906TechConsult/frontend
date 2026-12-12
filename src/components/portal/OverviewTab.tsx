"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import type {
  ClientOnboardingRecord,
  FinancialRecord,
  Inquiry,
  SubscriberRecord,
} from "@/lib/api/types";
import { adminApi } from "./portalApi";
import { HorizontalBarBreakdown, RevenueTrendChart } from "./PortalCharts";
import type { PortalTab } from "./PortalDashboard";

interface OverviewTabProps {
  isAdmin: boolean;
  onNavigate: (tab: PortalTab) => void;
  onError: (msg: string) => void;
}

function formatNaira(cents: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function OverviewTab({
  isAdmin,
  onNavigate,
  onError,
}: OverviewTabProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [inqRes, obRes, subRes, finRes] = await Promise.all([
          adminApi<{ inquiries: Inquiry[] }>("inquiries"),
          isAdmin
            ? adminApi<{ onboardings: ClientOnboardingRecord[] }>("onboarding")
            : Promise.resolve({ onboardings: [] }),
          isAdmin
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
  }, [isAdmin, onError]);

  const paidRevenueCents = useMemo(
    () =>
      financials
        .filter((f) => f.status === "paid")
        .reduce((acc, f) => acc + f.amount_cents, 0),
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

  const metrics = [
    {
      label: "Collected Revenue",
      value: loading ? "—" : formatNaira(paidRevenueCents),
      sub: `${financials.filter((f) => f.status === "pending").length} pending invoice(s)`,
      tab: "financials" as const,
      adminOnly: true,
    },
    {
      label: "Active Clients",
      value: loading ? "—" : String(onboardings.length),
      sub: `${onboardings.filter((o) => o.status === "active").length} active engagements`,
      tab: "onboarding" as const,
      adminOnly: true,
    },
    {
      label: "Open Inquiries",
      value: loading ? "—" : String(inquiries.length),
      sub: `${inquiries.filter((i) => i.status === "new").length} awaiting triage`,
      tab: "inquiries" as const,
      adminOnly: false,
    },
    {
      label: "Marketing Audience",
      value: loading ? "—" : String(subscribers.length),
      sub: "Subscribed contacts",
      tab: "marketing" as const,
      adminOnly: true,
    },
  ].filter((m) => !m.adminOnly || isAdmin);

  return (
    <div className="space-y-6">
      {/* Executive KPI Strip */}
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
      {isAdmin && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-light">
                  Revenue &amp; Cashflow Overview
                </h2>
                <p className="text-xs text-light-muted">
                  Settled vs. pending billing across active client engagements.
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
              <p className="py-12 text-center text-xs text-light-muted">
                No billing records yet.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-5">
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
              <HorizontalBarBreakdown items={sectorBreakdown} />
            ) : (
              <p className="py-12 text-center text-xs text-light-muted">
                No client records yet.
              </p>
            )}
          </section>
        </div>
      )}

      {/* Automated Quick Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-light">
            Automated Workflows
          </h2>
          <p className="mt-0.5 text-xs text-light-muted">
            Register clients, issue milestone invoices, dispatch email
            campaigns, or export executive reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {isAdmin && (
            <>
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<PlusIcon className="h-3.5 w-3.5" />}
                onClick={() => onNavigate("onboarding")}
              >
                Register Client
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigate("financials")}
              >
                New Invoice
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigate("marketing")}
              >
                Send Campaign
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Recent Clients & Billing Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-light">
              Active Client Accounts
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate("onboarding")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                Manage &rarr;
              </button>
            )}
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
                  <span className="shrink-0 rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-signal uppercase">
                    {ob.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-light">
              Recent Invoices
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate("financials")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                View ledger &rarr;
              </button>
            )}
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
                      {rec.invoice_number} • {formatNaira(rec.amount_cents)}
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
      </div>
    </div>
  );
}
