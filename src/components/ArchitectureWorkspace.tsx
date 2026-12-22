"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

const DELIVERY_STAGES = [
  {
    name: "Discovery",
    step: "01",
    tagline: "Align on business goals",
    summary:
      "We clarify your priorities, customer journey, and commercial targets before proposing a solution.",
    deliverable: "Clear scope & roadmap",
  },
  {
    name: "Blueprint",
    step: "02",
    tagline: "Design with clarity",
    summary:
      "Review the layout, key features, and milestone schedule upfront with zero surprises.",
    deliverable: "Design blueprint & timeline",
  },
  {
    name: "Delivery",
    step: "03",
    tagline: "Build in weekly sprints",
    summary:
      "Weekly progress updates with live previews your leadership team can test anytime.",
    deliverable: "Weekly live previews",
  },
  {
    name: "Launch & Care",
    step: "04",
    tagline: "Go live with ownership",
    summary:
      "Smooth launch, full asset handover, and dependable support as your organization scales.",
    deliverable: "Full ownership & support",
  },
] as const;

const CORE_GUARANTEES = [
  {
    title: "100% Client Ownership",
    detail: "Your code, domains, and cloud accounts belong completely to you.",
  },
  {
    title: "Plain-English Updates",
    detail: "Weekly progress framed around business outcomes, never jargon.",
  },
  {
    title: "Registered Accountability",
    detail: "Operated by 0906 Technologies (CAC BN 10046051) with direct care.",
  },
] as const;

export function ArchitectureWorkspace() {
  const [activeStage, setActiveStage] = useState(0);
  const currentStage = DELIVERY_STAGES[activeStage];

  return (
    <Section id="how-we-work" surface="dark-elevated">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="How We Work"
            title="Simple, transparent delivery from idea to launch."
            description="Four focused stages that keep your team aligned and in control."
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

      {/* Streamlined 4-Stage Interactive Delivery Bar */}
      <Reveal delayMs={80}>
        <div className="mt-8 space-y-4">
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
                    "group flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:p-5",
                    isSelected
                      ? "border-signal bg-surface"
                      : "border-line bg-canvas/70 hover:border-line-strong hover:bg-surface/80"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-mono text-[11px] tracking-widest uppercase",
                        isSelected ? "text-signal" : "text-light-muted"
                      )}
                    >
                      Stage {stage.step}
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
                  <div className="mt-3">
                    <p className="text-base font-semibold tracking-tight text-light">
                      {stage.name}
                    </p>
                    <p className="mt-0.5 text-xs text-light-muted">
                      {stage.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Single Compact Active Stage Focus Strip */}
          <div
            role="tabpanel"
            key={currentStage.name}
            className="panel-fade-in flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:p-6"
          >
            <div className="min-w-0 max-w-2xl">
              <p className="font-mono text-[10px] tracking-widest text-signal uppercase">
                Stage {currentStage.step} • {currentStage.name}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-light-muted sm:text-base">
                {currentStage.summary}
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald/25 bg-emerald/10 px-4 py-2 text-xs font-medium text-emerald">
              <CheckIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{currentStage.deliverable}</span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Slim 3-Item Guarantees Footer Strip */}
      <Reveal delayMs={120}>
        <div className="mt-8 grid gap-6 border-t border-line pt-7 sm:grid-cols-3">
          {CORE_GUARANTEES.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
              <div>
                <p className="text-sm font-semibold text-light">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-light-muted">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
