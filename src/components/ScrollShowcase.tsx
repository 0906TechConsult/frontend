"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

interface ShowcasePillar {
  id: string;
  index: string;
  headline: string;
  subtitle: string;
  detail: string;
}

const SHOWCASE_PILLARS: ShowcasePillar[] = [
  {
    id: "platforms",
    index: "[01]",
    headline: "Web & Portals",
    subtitle: "Websites & client platforms built to earn trust",
    detail:
      "Fast, mobile-ready company websites, customer portals, and booking systems tailored to how your business operates.",
  },
  {
    id: "advisory",
    index: "[02]",
    headline: "IT Advisory",
    subtitle: "Practical digital strategy without guesswork",
    detail:
      "Clear, executive-level technology guidance so your business invests in tools that deliver measurable return.",
  },
  {
    id: "cloud",
    index: "[03]",
    headline: "Cloud & Uptime",
    subtitle: "Secure hosting, backups & daily reliability",
    detail:
      "Protected company data, automated backups, and dependable uptime so your operations run smoothly every day.",
  },
  {
    id: "automation",
    index: "[04]",
    headline: "Automation",
    subtitle: "Connected workflows that save hours weekly",
    detail:
      "Streamlined inquiries, automated reporting, and practical AI assistants integrated cleanly into your daily tools.",
  },
];

export function ScrollShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activePillar = SHOWCASE_PILLARS[activeIndex];

  return (
    <Section
      id="showcase"
      surface="dark"
      className="bg-crosshair-grid border-t-0"
    >
      {/* Top 2-Column Editorial Statement */}
      <Reveal>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-light sm:text-4xl lg:text-[3.1rem]">
              <span className="text-signal">0906 Technologies,</span> building
              digital systems and IT solutions for ambitious businesses.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="max-w-md text-sm leading-relaxed text-light-muted sm:text-base">
              Thoughtful execution, dependable delivery, and real business
              ownership from first conversation to launch.
            </p>
          </div>
        </div>
      </Reveal>

      {/* Matured Split Architectural Showcase Card */}
      <Reveal delayMs={100}>
        <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f0d] shadow-2xl shadow-black/50">
          <div className="grid lg:grid-cols-12">
            {/* Left: Editorial Studio Photograph + Subtle Caption Overlay */}
            <div className="relative min-h-72 overflow-hidden sm:min-h-96 lg:col-span-7 lg:min-h-120">
              <Image
                src="/images/studio-team.jpg"
                alt="0906 Technologies team collaborating on business digital systems"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
                priority
              />
              {/* Subtle vignette for text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#080a08]/90 via-[#080a08]/20 to-transparent"
              />

              {/* Bottom Editorial Caption */}
              <div className="absolute right-0 bottom-0 left-0 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-7">
                <div className="max-w-md">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
                    {activePillar.index} {activePillar.headline}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-light/90">
                    {activePillar.detail}
                  </p>
                </div>

                <Link
                  href="/capabilities"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-[#080a08]/75 px-4 py-2 font-mono text-xs font-medium text-light backdrop-blur-md transition-colors hover:border-signal hover:text-signal"
                >
                  <span>All Services</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>

            {/* Right: 4 Stacked Matured Architectural Rows */}
            <div
              role="tablist"
              aria-label="0906 Technologies core business pillars"
              className="flex flex-col divide-y divide-white/10 border-t border-white/10 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-white/10"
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
                      "group flex flex-1 flex-col justify-center px-6 py-6 text-left transition-colors duration-200 sm:px-8",
                      selected
                        ? "bg-white/[0.04]"
                        : "hover:bg-white/[0.02]"
                    )}
                  >
                    <div className="flex w-full items-start justify-between gap-4">
                      <div>
                        <span
                          className={cn(
                            "block text-2xl font-semibold tracking-tight transition-colors sm:text-[1.75rem]",
                            selected
                              ? "text-signal"
                              : "text-light group-hover:text-signal/90"
                          )}
                        >
                          {pillar.headline}
                        </span>
                        <span className="mt-1.5 block text-sm text-light-muted">
                          {pillar.subtitle}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-xs transition-colors",
                          selected ? "text-signal" : "text-light-muted/60"
                        )}
                      >
                        {pillar.index}
                      </span>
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
