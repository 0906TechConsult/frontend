"use client";

import { useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { PROCESS_TABS } from "@/data/company";
import { cn } from "@/lib/cn";

const DELIVERY_STAGES = [
  {
    name: "Discovery",
    tagline: "Align on commercial goals",
    summary:
      "We listen closely to your business objectives, customer journey, and operational bottlenecks before proposing any solution.",
    deliverable: "Clear project scope & priority roadmap",
    visibility: "Initial leadership alignment session",
  },
  {
    name: "Blueprint",
    tagline: "Plan & design with clarity",
    summary:
      "You review the visual direction, key features, and milestone schedule upfront so there are zero surprises once work begins.",
    deliverable: "Interactive layout & milestone timeline",
    visibility: "Sign-off before build starts",
  },
  {
    name: "Delivery",
    tagline: "Build in transparent sprints",
    summary:
      "We ship weekly progress updates with live staging previews your leadership team can click through and test at any time.",
    deliverable: "Live preview links & weekly progress notes",
    visibility: "Weekly checkpoint reviews",
  },
  {
    name: "Launch & Care",
    tagline: "Go live with confidence",
    summary:
      "We handle a smooth launch, transfer full ownership of every digital asset to your company, and remain available for ongoing support.",
    deliverable: "Production launch, training & full ownership",
    visibility: "Post-launch care & priority support",
  },
] as const;

export function ArchitectureWorkspace() {
  const [activeStage, setActiveStage] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentStage = DELIVERY_STAGES[activeStage];
  const currentTab = PROCESS_TABS[activeTabIdx];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % PROCESS_TABS.length;
      setActiveTabIdx(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + PROCESS_TABS.length) % PROCESS_TABS.length;
      setActiveTabIdx(prev);
      tabRefs.current[prev]?.focus();
    }
  };

  return (
    <Section id="how-we-work" surface="dark-elevated">
      <Reveal>
        <SectionHeader
          eyebrow="How We Work"
          title="Simple, transparent delivery from idea to launch."
          description="Our delivery process keeps your leadership team informed, aligned, and in control at every milestone."
        />
      </Reveal>

      {/* 1. Connected Interactive 4-Stage Delivery Stepper */}
      <Reveal delayMs={80}>
        <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-canvas shadow-sm">
          {/* Animated Progress Track */}
          <div className="h-1 w-full bg-surface-card">
            <div
              className="h-full bg-linear-to-r from-signal to-emerald transition-all duration-500 ease-out"
              style={{
                width: `${((activeStage + 1) / DELIVERY_STAGES.length) * 100}%`,
              }}
            />
          </div>

          {/* Stage Selector Row */}
          <div
            role="tablist"
            aria-label="Delivery stages"
            className="grid divide-y divide-line border-b border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
          >
            {DELIVERY_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStage;
              return (
                <button
                  key={stage.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStage(idx)}
                  className={cn(
                    "group relative p-5 text-left transition-colors duration-200 sm:p-6",
                    isSelected
                      ? "bg-surface"
                      : "hover:bg-hover-surface/60"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-base font-semibold tracking-tight transition-colors",
                        isSelected ? "text-signal" : "text-light"
                      )}
                    >
                      {stage.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 rounded-full transition-colors",
                        isSelected
                          ? "bg-signal"
                          : idx < activeStage
                            ? "bg-emerald"
                            : "bg-line-strong"
                      )}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-light-muted">
                    {stage.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Connected Stage Detail Readout */}
          <div
            key={currentStage.name}
            role="tabpanel"
            className="panel-fade-in grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
                Stage Focus • {currentStage.name}
              </p>
              <p className="mt-2 text-base leading-relaxed font-medium text-light sm:text-lg">
                {currentStage.summary}
              </p>
            </div>

            <dl className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  What You Receive
                </dt>
                <dd className="mt-1 text-sm font-semibold text-emerald">
                  {currentStage.deliverable}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                  Leadership Visibility
                </dt>
                <dd className="mt-1 text-sm font-semibold text-light">
                  {currentStage.visibility}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Reveal>

      {/* 2. Modern Segmented Pill Explorer (Approach / Partnership / Guarantees) */}
      <Reveal delayMs={140}>
        <div className="mt-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                {currentTab.label}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
                {currentTab.headline}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-light-muted sm:text-base">
                {currentTab.description}
              </p>
            </div>

            {/* Segmented Pill Switcher */}
            <div
              role="tablist"
              aria-label="How 0906 Technologies delivers"
              className="inline-flex w-full flex-wrap gap-1 rounded-full border border-line bg-canvas p-1.5 sm:w-auto"
            >
              {PROCESS_TABS.map((tab, idx) => {
                const selected = idx === activeTabIdx;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTabIdx(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={cn(
                      "min-h-10 flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:flex-initial",
                      selected
                        ? "bg-signal text-white shadow-xs"
                        : "text-light-muted hover:text-light"
                    )}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Bento Points + Highlights */}
          <div
            key={currentTab.id}
            id={`panel-${currentTab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${currentTab.id}`}
            className="panel-fade-in mt-8"
          >
            <div className="grid gap-5 md:grid-cols-3">
              {currentTab.points.map((point) => (
                <SpotlightCard key={point.title} className="p-6">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-signal"
                    />
                    <h4 className="text-base font-semibold text-light">
                      {point.title}
                    </h4>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-light-muted">
                    {point.detail}
                  </p>
                </SpotlightCard>
              ))}
            </div>

            <dl className="mt-5 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-canvas sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {currentTab.highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <dt className="font-mono text-xs text-light-muted">
                    {item.label}
                  </dt>
                  <dd className="font-mono text-xs font-semibold text-light">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
