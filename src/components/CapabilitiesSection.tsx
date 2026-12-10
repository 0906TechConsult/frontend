"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { CAPABILITIES } from "@/data/company";
import { cn } from "@/lib/cn";

const GOAL_FILTERS = [
  { key: "all", label: "All Business Solutions" },
  ...CAPABILITIES.map((c) => ({ key: c.goalKey, label: c.goalLabel })),
] as const;

export function CapabilitiesSection() {
  const [selectedGoal, setSelectedGoal] = useState<string>("all");

  const visibleCapabilities =
    selectedGoal === "all"
      ? CAPABILITIES
      : CAPABILITIES.filter((cap) => cap.goalKey === selectedGoal);

  return (
    <Section id="capabilities" surface="dark" className="bg-crosshair-grid">
      <Reveal>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Business Solutions"
            title="Technology built around measurable business outcomes."
            description="Filter by what matters most to your organization right now—whether winning clients, streamlining operations, or planning your next stage of growth."
          />
        </div>

        {/* Interactive Business Goal Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter services by business goal"
          className="mt-8 flex flex-wrap gap-2"
        >
          {GOAL_FILTERS.map((filter) => {
            const isActive = selectedGoal === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedGoal(filter.key)}
                className={cn(
                  "min-h-10 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm",
                  isActive
                    ? "border-signal bg-signal text-white shadow-sm shadow-signal/20"
                    : "border-line bg-surface text-light-muted hover:border-line-strong hover:text-light"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </Reveal>

      <div className="mt-10 space-y-8 sm:space-y-10">
        {visibleCapabilities.map((cap, idx) => {
          const isReversed = idx % 2 === 1;
          return (
            <article
              key={cap.id}
              className="panel-fade-in group overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-colors duration-300 hover:border-line-strong"
            >
              <div className="grid lg:grid-cols-12">
                {/* Editorial Visual Column */}
                <div
                  className={cn(
                    "relative aspect-16/10 w-full overflow-hidden bg-surface-card lg:col-span-6 lg:aspect-auto lg:min-h-92",
                    isReversed && "lg:order-2"
                  )}
                >
                  <Image
                    src={cap.image}
                    alt={cap.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent"
                  />
                  <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-ink/75 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                    {cap.tag}
                  </span>
                </div>

                {/* Business-Centered Content Column */}
                <div
                  className={cn(
                    "flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10",
                    isReversed && "lg:order-1"
                  )}
                >
                  <div>
                    <p className="font-mono text-[11px] font-medium text-signal">
                      {cap.idealFor}
                    </p>
                    <h3 className="mt-2.5 text-2xl font-semibold tracking-tight text-light sm:text-[1.75rem]">
                      {cap.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                      {cap.summary}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-line pt-5">
                      {cap.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-light/90"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 font-mono text-xs font-bold text-emerald"
                          >
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                        Business Outcome
                      </p>
                      <p className="text-xs font-semibold text-emerald sm:text-sm">
                        {cap.businessImpact}
                      </p>
                    </div>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-canvas px-4 py-2 font-mono text-xs font-semibold text-light transition-colors hover:border-signal hover:text-signal"
                    >
                      <span>Discuss {cap.tag}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
