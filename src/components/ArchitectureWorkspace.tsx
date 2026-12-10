"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { PROCESS_TABS } from "@/data/company";
import { cn } from "@/lib/cn";

const DELIVERY_STEPS = [
  {
    name: "Discovery",
    detail: "We listen to your goals, customer needs, and business priorities.",
  },
  {
    name: "Blueprint",
    detail: "You receive a clear plan, timeline, and design before we build.",
  },
  {
    name: "Delivery",
    detail: "Weekly progress updates with real previews you can test anytime.",
  },
  {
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
    <Section id="how-we-work" surface="dark-elevated">
      <Reveal>
        <SectionHeader
          eyebrow="How We Work"
          title="Simple, transparent delivery from idea to launch."
          description="No confusing jargon or surprises. Our delivery process keeps your leadership team informed at every milestone."
        />
      </Reveal>

      {/* Interactive Delivery Pipeline (No Numbers) */}
      <Reveal delayMs={80}>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_STEPS.map((item, idx) => {
            const isCurrent = idx === activeStep;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "rounded-xl border p-5 text-left transition-all duration-200",
                  isCurrent
                    ? "border-signal bg-canvas shadow-lg shadow-black/10"
                    : "border-line bg-canvas/60 hover:border-line-strong hover:bg-canvas"
                )}
              >
                <div className="flex items-center justify-between font-mono text-xs">
                  <span
                    className={cn(
                      "font-semibold",
                      isCurrent ? "text-light" : "text-light-muted"
                    )}
                  >
                    {item.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      isCurrent ? "bg-signal" : "bg-line"
                    )}
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-light-muted">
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
            className="flex flex-wrap items-center border-b border-line bg-surface-card"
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
                    "min-h-12 border-r border-line px-6 py-3 font-mono text-xs transition-colors",
                    selected
                      ? "border-b-2 border-b-signal bg-surface font-semibold text-light"
                      : "text-light-muted hover:bg-hover-surface hover:text-light"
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

              <dl className="mt-8 space-y-3 border-t border-line pt-6">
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
              {activeTab.points.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-line bg-canvas p-5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-signal"
                    />
                    <h4 className="text-sm font-semibold text-light">
                      {point.title}
                    </h4>
                  </div>
                  <p className="mt-2 pl-5 text-xs leading-relaxed text-light-muted sm:text-sm">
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
