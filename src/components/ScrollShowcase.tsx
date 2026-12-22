"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SHOWCASE_PILLARS } from "@/data/company";
import { cn } from "@/lib/cn";

export function ScrollShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activePillar = SHOWCASE_PILLARS[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_PILLARS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <Section id="showcase" surface="dark-elevated" className="bg-crosshair-grid">
      {/* Top 2-Column Editorial Statement */}
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-light text-balance sm:text-4xl lg:text-[3rem]">
              <span className="text-signal">0906 Technologies,</span> building
              digital systems and IT solutions for ambitious businesses.
            </h2>
          </div>

          <div className="min-w-0 lg:col-span-5 lg:pb-1">
            <p className="max-w-md text-sm leading-relaxed text-light-muted sm:text-base">
              Thoughtful execution, dependable delivery, and real business
              ownership from first conversation to launch.
            </p>
          </div>
        </div>
      </Reveal>

      {/* Matured Split Architectural Showcase Card */}
      <Reveal delayMs={100}>
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="mt-10 overflow-hidden rounded-2xl border border-line bg-surface shadow-xs sm:mt-12"
        >
          <div className="grid lg:grid-cols-12">
            {/* Left: Smooth Blur/Scale Crossfading Photographs + Keyed Caption */}
            <div className="flex flex-col lg:col-span-7">
              <div
                className="relative aspect-video w-full overflow-hidden sm:aspect-auto sm:min-h-96 lg:h-full lg:min-h-124"
                style={{ position: "relative" }}
              >
                {SHOWCASE_PILLARS.map((pillar, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <Image
                      key={pillar.id}
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className={cn(
                        "object-cover object-center transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
                        isActive
                          ? "scale-100 opacity-100 blur-none"
                          : "pointer-events-none scale-105 opacity-0 blur-xs"
                      )}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-0 bg-linear-to-t from-ink/92 via-ink/30 to-transparent"
                />

                {/* Desktop/Tablet Overlay Caption with Keyed Transition */}
                <div className="hidden sm:flex absolute right-0 bottom-0 left-0 flex-row items-end justify-between gap-4 p-7">
                  <div key={activePillar.id} className="panel-fade-in max-w-md">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
                      {activePillar.headline}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/95">
                      {activePillar.detail}
                    </p>
                  </div>

                  <Link
                    href="/capabilities"
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-ink/80 px-4 py-2 font-mono text-xs font-medium text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-300"
                  >
                    <span>All Services</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>

              {/* Mobile Caption Below Image */}
              <div className="border-t border-line bg-surface-card p-5 sm:hidden">
                <div key={activePillar.id} className="panel-fade-in">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-signal">
                    {activePillar.headline}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-light-muted">
                    {activePillar.detail}
                  </p>
                </div>
                <Link
                  href="/capabilities"
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 font-mono text-xs font-medium text-light"
                >
                  <span>All Services</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>

            {/* Right: 4 Stacked Interactive Rows */}
            <div
              role="tablist"
              aria-label="0906 Technologies core business pillars"
              className="flex flex-col divide-y divide-line border-t border-line lg:col-span-5 lg:border-t-0 lg:border-l lg:border-line"
            >
              {SHOWCASE_PILLARS.map((pillar, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveIndex(idx)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={cn(
                      "group relative flex flex-1 flex-col justify-center px-5 py-4 text-left transition-all duration-300 ease-out sm:px-8 sm:py-6",
                      selected
                        ? "bg-hover-surface"
                        : "hover:bg-hover-surface/60"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-0 bottom-0 left-0 w-0.5 bg-signal transition-transform duration-300 ease-out origin-center",
                        selected ? "scale-y-100" : "scale-y-0"
                      )}
                    />
                    <div className="flex w-full items-center justify-between gap-4">
                      <div className="min-w-0">
                        <span
                          className={cn(
                            "block text-lg font-semibold tracking-tight transition-colors duration-200 sm:text-2xl",
                            selected
                              ? "text-signal"
                              : "text-light group-hover:text-signal"
                          )}
                        >
                          {pillar.headline}
                        </span>
                        <span className="mt-1 block text-xs text-light-muted sm:text-sm">
                          {pillar.subtitle}
                        </span>
                      </div>
                      <ArrowRightIcon
                        className={cn(
                          "h-4 w-4 transition-all duration-300 ease-out",
                          selected
                            ? "translate-x-0 text-signal opacity-100"
                            : "-translate-x-2 text-light-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                        )}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
