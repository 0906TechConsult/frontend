"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

interface ShowcasePillar {
  id: string;
  headline: string;
  subtitle: string;
  detail: string;
}

const SHOWCASE_PILLARS: ShowcasePillar[] = [
  {
    id: "platforms",
    headline: "Web & Portals",
    subtitle: "Websites & client platforms built to earn trust",
    detail:
      "Fast, mobile-ready company websites, customer portals, and booking systems tailored to how your business operates.",
  },
  {
    id: "advisory",
    headline: "IT Advisory",
    subtitle: "Practical digital strategy without guesswork",
    detail:
      "Clear, executive-level technology guidance so your business invests in tools that deliver measurable return.",
  },
  {
    id: "cloud",
    headline: "Cloud & Uptime",
    subtitle: "Secure hosting, backups & daily reliability",
    detail:
      "Protected company data, automated backups, and dependable uptime so your operations run smoothly every day.",
  },
  {
    id: "automation",
    headline: "Workflow Systems",
    subtitle: "Connected workflows that save hours weekly",
    detail:
      "Streamlined inquiries, automated reporting, and connected business tools integrated cleanly into your operations.",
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
              <span className="text-ink bg-signal px-2 py-0.5 rounded-sm mr-2 inline-block">
                0906 Technologies,
              </span>
              building digital systems and IT solutions for ambitious
              businesses.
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
        <div className="mt-12 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/15">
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
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-[#080a08]/90 via-[#080a08]/25 to-transparent"
              />

              <div className="absolute right-0 bottom-0 left-0 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-7">
                <div className="max-w-md">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
                    {activePillar.headline}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                    {activePillar.detail}
                  </p>
                </div>

                <Link
                  href="/capabilities"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-[#080a08]/80 px-4 py-2 font-mono text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-signal hover:text-signal"
                >
                  <span>All Services</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>

            {/* Right: 4 Stacked Matured Rows (No Numbers) */}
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
                      "group flex flex-1 flex-col justify-center px-6 py-6 text-left transition-colors duration-200 sm:px-8",
                      selected
                        ? "bg-hover-surface border-l-2 border-l-signal"
                        : "hover:bg-hover-surface"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-4">
                      <div>
                        <span
                          className={cn(
                            "block text-2xl font-semibold tracking-tight transition-colors sm:text-[1.75rem]",
                            selected
                              ? "text-light"
                              : "text-light/85 group-hover:text-light"
                          )}
                        >
                          {pillar.headline}
                        </span>
                        <span className="mt-1.5 block text-sm text-light-muted">
                          {pillar.subtitle}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "font-mono text-sm transition-transform duration-200",
                          selected
                            ? "translate-x-0 text-light"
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
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
