"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { PROCESS_TABS } from "@/data/company";
import { cn } from "@/lib/cn";

const DELIVERY_STEPS = [
  {
    step: "01",
    name: "Discovery",
    detail: "We listen to your goals, customer needs, and business priorities.",
  },
  {
    step: "02",
    name: "Blueprint",
    detail: "You receive a clear plan, timeline, and design before we build.",
  },
  {
    step: "03",
    name: "Delivery",
    detail: "Weekly progress updates with real previews you can test anytime.",
  },
  {
    step: "04",
    name: "Launch & Care",
    detail: "Smooth go-live, full ownership handover, and ongoing support.",
  },
] as const;

export function ArchitectureWorkspace() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeTab = PROCESS_TABS[activeIndex];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % PROCESS_TABS.length;
      setActiveIndex(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + PROCESS_TABS.length) % PROCESS_TABS.length;
      setActiveIndex(prev);
      tabRefs.current[prev]?.focus();
    }
  };

  return (
    <Section id="how-we-work" surface="dark" className="beam-divider">
      <Reveal>
        <SectionHeader
          theme="dark"
          eyebrow="03 // How We Work"
          title="Simple, transparent delivery from idea to launch."
          description="No confusing jargon or surprises. Our four-step process keeps your leadership team informed at every milestone."
        />
      </Reveal>

      {/* Interactive 4-Phase Business Delivery Pipeline */}
      <Reveal delayMs={80}>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_STEPS.map((item, idx) => {
            const isCurrent = idx === activeStep;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "rounded-xl border p-5 text-left transition-all duration-200",
                  isCurrent
                    ? "border-signal/60 bg-surface-card shadow-lg shadow-signal/5"
                    : "border-white/10 bg-surface/60 hover:border-white/25 hover:bg-surface"
                )}
              >
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className={isCurrent ? "text-signal" : "text-light-muted"}>
                    STEP {item.step}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isCurrent ? "bg-signal" : "bg-white/15"
                    )}
                  />
                </div>
                <p className="mt-2.5 text-base font-semibold text-light">
                  {item.name}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-light-muted">
                  {item.detail}
                </p>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Business Partnership Tabs */}
      <Reveal delayMs={140}>
        <Card variant="terminal" className="mt-8 overflow-hidden">
          <div
            role="tablist"
            aria-label="How 0906 Technologies delivers"
            className="flex flex-wrap items-center border-b border-white/10 bg-surface"
          >
            {PROCESS_TABS.map((tab, idx) => {
              const selected = idx === activeIndex;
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
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={cn(
                    "min-h-12 border-r border-white/10 px-6 py-3 font-mono text-xs transition-colors",
                    selected
                      ? "border-b-2 border-b-signal bg-[#050605] font-semibold text-signal"
                      : "text-light-muted hover:bg-white/5 hover:text-light"
                  )}
                >
                  {tab.tabLabel}
                </button>
              );
            })}
          </div>

          <div
            id={`panel-${activeTab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab.id}`}
            className="grid gap-8 p-6 lg:grid-cols-12 lg:p-8"
          >
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-emerald">
                  {activeTab.label}
                </span>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-light">
                  {activeTab.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-light-muted">
                  {activeTab.description}
                </p>
              </div>

              <dl className="mt-8 space-y-3 border-t border-white/10 pt-6">
                {activeTab.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <dt className="font-mono text-xs text-light-muted">
                      {item.label}
                    </dt>
                    <dd className="font-mono text-xs font-medium text-light">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="grid gap-4 lg:col-span-7">
              {activeTab.points.map((point, idx) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-white/10 bg-surface p-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-signal/15 font-mono text-xs font-semibold text-signal">
                      0{idx + 1}
                    </span>
                    <h4 className="text-sm font-semibold text-light">
                      {point.title}
                    </h4>
                  </div>
                  <p className="mt-2 pl-9 text-xs leading-relaxed text-light-muted sm:text-sm">
                    {point.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
