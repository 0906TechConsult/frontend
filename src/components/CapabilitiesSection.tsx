"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { CAPABILITIES, type CapabilityItem } from "@/data/company";
import { cn } from "@/lib/cn";

export function CapabilitiesSection({
  capabilities,
}: {
  capabilities?: CapabilityItem[];
}) {
  const items =
    capabilities && capabilities.length > 0 ? capabilities : CAPABILITIES;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCap = items[activeIndex] ?? items[0];

  return (
    <Section id="capabilities" surface="dark" className="bg-crosshair-grid">
      <Reveal>
        <SectionHeader
          eyebrow="Business Solutions"
          title="Select a focus area to explore how we help."
          description="Practical digital & IT solutions built around clear commercial outcomes—without overwhelming complexity."
        />
      </Reveal>

      {/* Compact Interactive Split Showcase (No long vertical stacking) */}
      <Reveal delayMs={80}>
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: 4 Concise Business Solution Selectors */}
          <div
            role="tablist"
            aria-label="Business solutions"
            className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-5"
          >
            {items.map((cap, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "group relative flex flex-1 flex-col justify-center px-5 py-4 text-left transition-colors duration-200 sm:px-6 sm:py-5",
                    selected
                      ? "bg-hover-surface"
                      : "hover:bg-hover-surface/60"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-0 bottom-0 left-0 w-0.5 bg-signal transition-transform duration-300 origin-center",
                      selected ? "scale-y-100" : "scale-y-0"
                    )}
                  />
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "font-mono text-[10px] uppercase tracking-widest transition-colors",
                          selected ? "text-signal" : "text-light-muted"
                        )}
                      >
                        {cap.tag}
                      </p>
                      <p className="mt-1 text-base font-semibold tracking-tight text-light sm:text-lg">
                        {cap.goalLabel}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "font-mono text-sm transition-transform duration-200",
                        selected
                          ? "translate-x-0 text-signal"
                          : "-translate-x-1 text-light-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      )}
                    >
                      &rarr;
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Solution Spotlight */}
          <div
            role="tabpanel"
            className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-7"
          >
            {/* Crossfading Visual Banner */}
            <div
              className="relative aspect-video w-full overflow-hidden bg-surface-card sm:aspect-21/10"
              style={{ position: "relative" }}
            >
              {items.map((cap, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <Image
                    key={cap.id}
                    src={cap.image}
                    alt={cap.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className={cn(
                      "object-cover object-center transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      isActive
                        ? "scale-100 opacity-100 blur-none"
                        : "pointer-events-none scale-105 opacity-0 blur-xs"
                    )}
                  />
                );
              })}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-ink/75 via-ink/15 to-transparent"
              />
              <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-ink/75 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                {activeCap.tag}
              </span>
            </div>

            {/* Keyed Content Body */}
            <div key={activeCap.id} className="panel-fade-in p-6 sm:p-8">
              <p className="font-mono text-[11px] font-medium text-signal">
                {activeCap.idealFor}
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-light sm:text-2xl">
                {activeCap.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-light-muted sm:text-base">
                {activeCap.summary}
              </p>

              <ul className="mt-5 grid gap-2.5 border-t border-line pt-5 sm:grid-cols-1">
                {activeCap.deliverables.map((item) => (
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

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Business Outcome
                  </p>
                  <p className="text-xs font-semibold text-emerald sm:text-sm">
                    {activeCap.businessImpact}
                  </p>
                </div>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-signal-hover"
                >
                  <span>Discuss {activeCap.tag}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
