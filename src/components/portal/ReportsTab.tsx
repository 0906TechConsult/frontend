"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  ClientOnboardingRecord,
  EmailCampaignRecord,
  FinancialRecord,
  Inquiry,
} from "@/lib/api/types";
import { adminApi } from "./portalApi";
import { HorizontalBarBreakdown, RevenueTrendChart } from "./PortalCharts";

export function ReportsTab({ onError }: { onError: (msg: string) => void }) {
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [financials, setFinancials] = useState<FinancialRecord[]>([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [obRes, inqRes, campRes, finRes] = await Promise.all([
          adminApi<{ onboardings: ClientOnboardingRecord[] }>("onboarding"),
          adminApi<{ inquiries: Inquiry[] }>("inquiries"),
          adminApi<{ campaigns: EmailCampaignRecord[] }>("campaigns"),
          adminApi<{ financials: FinancialRecord[] }>("financials"),
        ]);
        if (active) {
          setOnboardings(obRes.onboardings ?? []);
          setInquiries(inqRes.inquiries ?? []);
          setCampaigns(campRes.campaigns ?? []);
          setFinancials(finRes.financials ?? []);
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load analytics reports."
          );
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [onError]);

  const industryBreakdown = useMemo(() => {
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

  const pipelineBreakdown = useMemo(() => {
    const statuses = ["pending", "reviewing", "active", "completed"] as const;
    return statuses.map((status) => {
      const count = onboardings.filter((o) => o.status === status).length;
      return {
        label: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
        displayValue: `${count}`,
        accent: status === "completed" ? "bg-emerald" : "bg-signal",
      };
    });
  }, [onboardings]);

  const revenueChart = useMemo(() => {
    return financials.slice(0, 4).map((f) => ({
      label: f.client_name.split(" ")[0] || f.invoice_number,
      paid: f.status === "paid" ? f.amount_cents / 100 : 0,
      pending: f.status !== "paid" ? f.amount_cents / 100 : 0,
    }));
  }, [financials]);

  const handleDownloadExecutiveCsv = () => {
    const lines = [
      "Section,Metric,Value",
      `Operations,Total Client Onboardings,${onboardings.length}`,
      `Operations,Active Clients,${onboardings.filter((o) => o.status === "active").length}`,
      `Operations,Completed Engagements,${onboardings.filter((o) => o.status === "completed").length}`,
      `Pipeline,Open Inquiries,${inquiries.length}`,
      `Growth,Email Campaigns Sent,${campaigns.length}`,
      `Financials,Total Invoices,${financials.length}`,
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `0906-executive-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-light">
            Executive Operations &amp; Growth Reports
          </h2>
          <p className="mt-0.5 text-xs text-light-muted">
            Real-time snapshot of client onboarding velocity, sector mix, and
            billing realization.
          </p>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={handleDownloadExecutiveCsv}
        >
          Download Executive Report (CSV)
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-6">
          <h3 className="text-sm font-semibold text-light">
            Client Sector Distribution
          </h3>
          <p className="mt-1 mb-5 text-xs text-light-muted">
            Active and completed organizations grouped by industry.
          </p>
          {industryBreakdown.length > 0 ? (
            <HorizontalBarBreakdown items={industryBreakdown} />
          ) : (
            <p className="py-8 text-center text-xs text-light-muted">
              No client sector data available yet.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-6">
          <h3 className="text-sm font-semibold text-light">
            Onboarding Pipeline Health
          </h3>
          <p className="mt-1 mb-5 text-xs text-light-muted">
            Stage-by-stage distribution across client engagements.
          </p>
          <HorizontalBarBreakdown items={pipelineBreakdown} />
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="text-sm font-semibold text-light">
          Revenue Realization by Engagement
        </h3>
        <p className="mt-1 mb-4 text-xs text-light-muted">
          Collected vs. pending billing across recent client accounts.
        </p>
        {revenueChart.length > 0 ? (
          <RevenueTrendChart data={revenueChart} />
        ) : (
          <p className="py-10 text-center text-xs text-light-muted">
            No billing data available yet.
          </p>
        )}
      </section>
    </div>
  );
}
