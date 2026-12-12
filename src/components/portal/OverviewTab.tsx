"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import type {
  ClientOnboardingRecord,
  EmailCampaignRecord,
  Inquiry,
  SubscriberRecord,
} from "@/lib/api/types";
import { adminApi } from "./portalApi";

interface OverviewTabProps {
  isAdmin: boolean;
  onNavigate: (
    tab:
      | "inquiries"
      | "onboarding"
      | "marketing"
      | "cms"
      | "users"
      | "audit"
      | "appearance"
  ) => void;
  onError: (msg: string) => void;
}

export function OverviewTab({
  isAdmin,
  onNavigate,
  onError,
}: OverviewTabProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [inqRes, obRes, subRes, campRes] = await Promise.all([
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
            ? adminApi<{ campaigns: EmailCampaignRecord[] }>("campaigns")
            : Promise.resolve({ campaigns: [] }),
        ]);

        if (active) {
          setInquiries(inqRes.inquiries ?? []);
          setOnboardings(obRes.onboardings ?? []);
          setSubscribers(subRes.subscribers ?? []);
          setCampaigns(campRes.campaigns ?? []);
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

  const metrics = [
    {
      label: "Client Onboardings",
      value: onboardings.length,
      sub: `${onboardings.filter((o) => o.status === "active").length} active`,
      tab: "onboarding" as const,
      adminOnly: true,
    },
    {
      label: "Open Inquiries",
      value: inquiries.length,
      sub: `${inquiries.filter((i) => i.status === "new").length} new`,
      tab: "inquiries" as const,
      adminOnly: false,
    },
    {
      label: "Email Subscribers",
      value: subscribers.length,
      sub: "Opted-in audience",
      tab: "marketing" as const,
      adminOnly: true,
    },
    {
      label: "Sent Campaigns",
      value: campaigns.length,
      sub: "Email marketing runs",
      tab: "marketing" as const,
      adminOnly: true,
    },
  ].filter((m) => !m.adminOnly || isAdmin);

  return (
    <div className="space-y-6">
      {/* KPI Summary Grid */}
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
            <p className="mt-3 text-3xl font-bold tracking-tight text-light">
              {loading ? "—" : metric.value}
            </p>
            <p className="mt-1 font-mono text-[11px] text-emerald">
              {metric.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Quick Actions Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-base font-semibold text-light">Quick Actions</h2>
          <p className="mt-0.5 text-xs text-light-muted">
            Onboard a new client, share a registration link, or launch an email
            campaign.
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
                onClick={() => onNavigate("marketing")}
              >
                Send Campaign
              </Button>
            </>
          )}
          <Link
            href="/onboarding"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-4 py-2 font-mono text-xs font-medium text-light transition-colors hover:border-signal"
          >
            <span>Public Onboarding Form</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Activity Split */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-light">
              Recent Client Onboardings
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate("onboarding")}
                className="cursor-pointer font-mono text-xs text-signal hover:underline"
              >
                View all &rarr;
              </button>
            )}
          </div>
          {onboardings.length === 0 ? (
            <p className="py-8 text-center text-xs text-light-muted">
              No clients registered yet. Use Register Client to add your first
              organization.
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
                      {ob.contact_name} • {ob.contact_email}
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
              Recent Inquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("inquiries")}
              className="cursor-pointer font-mono text-xs text-signal hover:underline"
            >
              View all &rarr;
            </button>
          </div>
          {inquiries.length === 0 ? (
            <p className="py-8 text-center text-xs text-light-muted">
              No inquiries received yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {inquiries.slice(0, 4).map((inq) => (
                <li
                  key={inq.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-light">
                      {inq.full_name}
                    </p>
                    <p className="truncate text-light-muted">
                      {inq.email}
                      {inq.company ? ` • ${inq.company}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-line bg-canvas px-2.5 py-0.5 font-mono text-[10px] text-light-muted uppercase">
                    {inq.status}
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
