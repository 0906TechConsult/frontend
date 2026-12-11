"use client";

import { useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { PROCESS_TABS } from "@/data/company";
import { cn } from "@/lib/cn";

const DELIVERY_STAGES = [
  {
    name: "Discovery",
    tagline: "Align on commercial goals",
    summary:
      "We clarify your business objectives, customer needs, and priorities before proposing a solution.",
    deliverable: "Clear scope & priority roadmap",
  },
  {
    name: "Blueprint",
    tagline: "Plan & design with clarity",
    summary:
      "You review the layout, key features, and milestone schedule upfront with zero surprises.",
    deliverable: "Design blueprint & timeline",
  },
  {
    name: "Delivery",
    tagline: "Build in transparent sprints",
    summary:
      "Weekly progress updates with live staging previews your leadership team can test anytime.",
    deliverable: "Live previews & weekly updates",
  },
  {
    name: "Launch & Care",
    tagline: "Go live with confidence",
    summary:
      "Smooth go-live, full ownership handover, and dependable ongoing support as you grow.",
    deliverable: "Launch, handover & ongoing care",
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
          description="Keeping your leadership team informed and in control at every milestone."
        />
      </Reveal>

      {/* 1. Compact 4-Stage Interactive Delivery Stepper */}
      <Reveal delayMs={80}>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-canvas shadow-sm">
          <div className="h-1 w-full bg-surface-card">
            <div
              className="h-full bg-linear-to-r from-signal to-emerald transition-all duration-500 ease-out"
              style={{
                width: `${((activeStage + 1) / DELIVERY_STAGES.length) * 100}%`,
              }}
            />
          </div>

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
                    "p-4 text-left transition-colors duration-200 sm:p-5",
                    isSelected
                      ? "bg-surface"
                      : "hover:bg-hover-surface/60"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-sm font-semibold tracking-tight transition-colors sm:text-base",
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
                  <p className="mt-1 text-xs text-light-muted">
                    {stage.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          <div
            key={currentStage.name}
            role="tabpanel"
            className="panel-fade-in flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
          >
            <p className="max-w-2xl text-sm leading-relaxed text-light">
              {currentStage.summary}
            </p>
            <span className="shrink-0 rounded-full border border-emerald/30 bg-emerald/10 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald">
              ✓ {currentStage.deliverable}
            </span>
          </div>
        </div>
      </Reveal>

      {/* 2. Compact Commitment Pill Switcher */}
      <Reveal delayMs={120}>
        <div className="mt-8 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-center">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-emerald">
                {currentTab.label}
              </p>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-light sm:text-xl">
                {currentTab.headline}
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="How 0906 Technologies delivers"
              className="inline-flex w-full flex-wrap gap-1 rounded-full border border-line bg-surface p-1 sm:w-auto"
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
                      "min-h-9 flex-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 sm:flex-initial",
                      selected
                        ? "bg-signal text-white"
                        : "text-light-muted hover:text-light"
                    )}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={currentTab.id}
            id={`panel-${currentTab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${currentTab.id}`}
            className="panel-fade-in mt-5 grid gap-4 md:grid-cols-3"
          >
            {currentTab.points.map((point) => (
              <div
                key={point.title}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-signal"
                  />
                  <h4 className="text-sm font-semibold text-light">
                    {point.title}
                  </h4>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-light-muted">
                  {point.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
