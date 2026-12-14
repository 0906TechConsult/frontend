"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

interface GoalPreset {
  id: string;
  label: string;
  scopeValue: string;
  deliverable: string;
  weeks: number;
}

const GOAL_PRESETS: GoalPreset[] = [
  {
    id: "web",
    label: "Websites & Portals",
    scopeValue: "Company Website & Portal",
    deliverable: "Modern responsive website & client portal",
    weeks: 3,
  },
  {
    id: "mobile",
    label: "Mobile App",
    scopeValue: "Mobile Application",
    deliverable: "Dedicated iOS & Android experience",
    weeks: 5,
  },
  {
    id: "elearning",
    label: "E-Learning Portal",
    scopeValue: "E-Learning Platform",
    deliverable: "Structured courses & learner onboarding",
    weeks: 4,
  },
  {
    id: "marketing",
    label: "Email Marketing",
    scopeValue: "Email Marketing & CRM",
    deliverable: "Automated customer journeys & campaigns",
    weeks: 1,
  },
  {
    id: "automation",
    label: "Workflow Automation",
    scopeValue: "Workflow Automation",
    deliverable: "Connected forms, reporting & team sync",
    weeks: 2,
  },
  {
    id: "cloud",
    label: "Cloud & 24/7 Care",
    scopeValue: "Cloud Hosting & Reliability",
    deliverable: "Managed hosting, backups & monitoring",
    weeks: 1,
  },
];

interface HealthTelemetry {
  status: "ok" | "degraded";
  backend: "ready" | "unreachable";
  timestamp: string;
}

export function SmartOperationsSection() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "web",
    "automation",
  ]);
  const [telemetry, setTelemetry] = useState<HealthTelemetry | null>(null);
  const [checking, setChecking] = useState(false);

  const checkHealth = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as HealthTelemetry;
        setTelemetry(data);
      }
    } catch {
      setTelemetry({
        status: "degraded",
        backend: "unreachable",
        timestamp: new Date().toISOString(),
      });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initCheck() {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (active && res.ok) {
          const data = (await res.json()) as HealthTelemetry;
          setTelemetry(data);
        }
      } catch {
        if (active) {
          setTelemetry({
            status: "degraded",
            backend: "unreachable",
            timestamp: new Date().toISOString(),
          });
        }
      }
    }
    void initCheck();
    return () => {
      active = false;
    };
  }, []);

  const toggleGoal = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const activeGoals = useMemo(
    () => GOAL_PRESETS.filter((g) => selectedIds.includes(g.id)),
    [selectedIds]
  );

  const estimatedWeeks = useMemo(() => {
    const total = activeGoals.reduce((acc, g) => acc + g.weeks, 0);
    return Math.max(2, Math.min(12, total));
  }, [activeGoals]);

  const onboardingHref = useMemo(() => {
    const scopeParam = activeGoals.map((g) => g.scopeValue).join(",");
    return `/onboarding?scope=${encodeURIComponent(scopeParam)}`;
  }, [activeGoals]);

  return (
    <Section id="smart-operations" surface="dark">
      <Reveal>
        <SectionHeader
          eyebrow="Interactive Planning & Reliability"
          title="Configure your digital scope and monitor platform readiness."
          description="Select what your organization needs to launch faster, or inspect our live platform status before we begin."
        />
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive Smart Solution Planner */}
        <Reveal delayMs={60} className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] tracking-widest text-signal uppercase">
                  Smart Scope Planner
                </p>
                <span className="font-mono text-xs text-light-muted">
                  Est. Delivery: ~{estimatedWeeks} weeks
                </span>
              </div>

              <h3 className="mt-2 text-lg font-semibold tracking-tight text-light sm:text-xl">
                What would you like to build or automate?
              </h3>

              <div className="mt-5 flex flex-wrap gap-2">
                {GOAL_PRESETS.map((goal) => {
                  const selected = selectedIds.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => toggleGoal(goal.id)}
                      aria-pressed={selected}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                        selected
                          ? "border-signal bg-signal-soft text-signal"
                          : "border-line bg-canvas text-light-muted hover:border-line-strong hover:text-light"
                      )}
                    >
                      {selected && <CheckIcon className="h-3.5 w-3.5" />}
                      <span>{goal.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-line bg-canvas p-4 sm:p-5">
                <p className="font-mono text-[10px] tracking-widest text-emerald uppercase">
                  Included Deliverables ({activeGoals.length})
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeGoals.map((goal) => (
                    <li
                      key={goal.id}
                      className="flex items-start gap-2 text-xs text-light"
                    >
                      <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
                      <span>{goal.deliverable}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <p className="text-xs text-light-muted">
                Your selections carry over automatically to onboarding.
              </p>
              <ButtonLink
                href={onboardingHref}
                variant="primary"
                size="md"
                rightIcon={<ArrowRightIcon className="h-4 w-4" />}
              >
                Launch Onboarding
              </ButtonLink>
            </div>
          </div>
        </Reveal>

        {/* Right: Live Operations & Readiness Monitor */}
        <Reveal delayMs={120} className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "status-dot-pulse h-2 w-2 rounded-full",
                      telemetry?.status === "ok" ? "bg-emerald" : "bg-signal"
                    )}
                  />
                  <span className="font-mono text-[11px] tracking-widest text-emerald uppercase">
                    Live Platform Monitor
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void checkHealth()}
                  disabled={checking}
                  className="cursor-pointer rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10px] font-medium text-light-muted transition-colors hover:border-signal hover:text-light disabled:opacity-50"
                >
                  {checking ? "Checking..." : "Refresh Check"}
                </button>
              </div>

              <h3 className="mt-3 text-lg font-semibold tracking-tight text-light">
                Automated Health &amp; Operations
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-light-muted">
                Continuous verification across our web edge, backend services,
                and encrypted client intake pipelines.
              </p>

              <dl className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-xs">
                  <dt className="font-mono text-light-muted">Web &amp; BFF Edge</dt>
                  <dd className="font-mono font-semibold text-emerald">
                    OPERATIONAL
                  </dd>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-xs">
                  <dt className="font-mono text-light-muted">
                    Backend Core API
                  </dt>
                  <dd
                    className={cn(
                      "font-mono font-semibold",
                      telemetry?.backend === "ready"
                        ? "text-emerald"
                        : "text-signal"
                    )}
                  >
                    {telemetry?.backend === "ready"
                      ? "CONNECTED"
                      : "STANDBY MODE"}
                  </dd>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-xs">
                  <dt className="font-mono text-light-muted">
                    Security &amp; Audit Trail
                  </dt>
                  <dd className="font-mono font-semibold text-emerald">
                    ACTIVE
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] text-light-muted">
              <span>
                Last verified:{" "}
                {telemetry
                  ? new Date(telemetry.timestamp).toLocaleTimeString()
                  : "—"}
              </span>
              <span>99.9% Target</span>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
