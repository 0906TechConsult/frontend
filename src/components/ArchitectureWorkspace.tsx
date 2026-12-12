"use client";

import { useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { PROCESS_TABS } from "@/data/company";
import { cn } from "@/lib/cn";

const DELIVERY_STAGES = [
  {
    name: "Discovery",
    cadence: "Stage 01 • Alignment",
    tagline: "Align on commercial goals",
    summary:
      "We clarify your business objectives, customer needs, and operational priorities before proposing a solution.",
    deliverable: "Clear scope & priority roadmap",
  },
  {
    name: "Blueprint",
    cadence: "Stage 02 • Architecture",
    tagline: "Plan & design with clarity",
    summary:
      "You review the layout, key features, and milestone schedule upfront with zero surprises.",
    deliverable: "Design blueprint & timeline",
  },
  {
    name: "Delivery",
    cadence: "Stage 03 • Execution",
    tagline: "Build in transparent sprints",
    summary:
      "Weekly progress updates with live previews your leadership team can test anytime.",
    deliverable: "Live previews & weekly updates",
  },
  {
    name: "Launch & Care",
    cadence: "Stage 04 • Ownership",
    tagline: "Go live with confidence",
    summary:
      "Smooth go-live, full ownership handover, and dependable ongoing support as your business grows.",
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
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="How We Work"
            title="Simple, transparent delivery from idea to launch."
            description="Keeping your leadership team informed and in control at every milestone."
          />
          <ButtonLink
            href="/contact"
            variant="outline"
            size="sm"
            rightIcon={<ArrowRightIcon className="h-3.5 w-3.5" />}
          >
            Start Discovery
          </ButtonLink>
        </div>
      </Reveal>

      {/* 1. Modern 4-Stage Interactive Delivery Blueprint */}
      <Reveal delayMs={80}>
        <div className="mt-8 space-y-4">
          {/* Progress Rail */}
          <div
            aria-hidden="true"
            className="h-1 w-full overflow-hidden rounded-full bg-surface-card"
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-signal to-emerald transition-all duration-500 ease-out"
              style={{
                width: `${((activeStage + 1) / DELIVERY_STAGES.length) * 100}%`,
              }}
            />
          </div>

          {/* Interactive Stage Cards */}
          <div
            role="tablist"
            aria-label="Delivery stages"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {DELIVERY_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStage;
              const isCompleted = idx < activeStage;
              return (
                <button
                  key={stage.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStage(idx)}
                  className={cn(
                    "group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:p-5",
                    isSelected
                      ? "border-signal bg-surface"
                      : "border-line bg-canvas/70 hover:border-line-strong hover:bg-surface/80"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "font-mono text-[10px] tracking-widest uppercase",
                          isSelected ? "text-signal" : "text-light-muted"
                        )}
                      >
                        {stage.cadence}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2 w-2 rounded-full transition-colors",
                          isSelected
                            ? "bg-signal"
                            : isCompleted
                              ? "bg-emerald"
                              : "bg-line-strong"
                        )}
                      />
                    </div>
                    <h3 className="mt-2 text-base font-semibold tracking-tight text-light">
                      {stage.name}
                    </h3>
                    <p className="mt-1 text-xs text-light-muted">
                      {stage.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Executive Detail Panel */}
          <div
            key={currentStage.name}
            role="tabpanel"
            className="panel-fade-in flex flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-widest text-signal uppercase">
                {currentStage.name} Focus
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-light sm:text-base">
                {currentStage.summary}
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald/30 bg-emerald/10 px-4 py-2 font-mono text-xs font-medium text-emerald">
              <CheckIcon className="h-3.5 w-3.5" />
              <span>{currentStage.deliverable}</span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* 2. Trust & Ownership / Business Guarantees */}
      <Reveal delayMs={120}>
        <div className="mt-10 rounded-2xl border border-line bg-canvas p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 lg:flex-row lg:items-center">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-emerald uppercase">
                {currentTab.label}
              </p>
              <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-light sm:text-2xl">
                {currentTab.headline}
              </h3>
              <p className="mt-1.5 max-w-2xl text-sm text-light-muted">
                {currentTab.description}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="How 0906 Technologies delivers"
              className="inline-flex w-full shrink-0 flex-wrap gap-1 rounded-full border border-line bg-surface p-1 sm:w-auto"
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
                      "min-h-9 flex-1 cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:flex-initial",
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
            className="panel-fade-in mt-6 grid gap-4 md:grid-cols-3"
          >
            {currentTab.points.map((point) => (
              <div
                key={point.title}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-signal/50"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-emerald/30 bg-emerald/10 text-emerald">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <h4 className="text-sm font-semibold tracking-tight text-light">
                    {point.title}
                  </h4>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-light-muted sm:text-sm">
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
