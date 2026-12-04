"use client";

import Link from "next/link";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { COMPANY_PROFILE } from "@/data/company";
import { cn } from "@/lib/cn";

interface DisciplineFocus {
  id: string;
  index: string;
  label: string;
  headline: string;
  focusTag: string;
  outcome: string;
}

const DISCIPLINES: DisciplineFocus[] = [
  {
    id: "platforms",
    index: "01",
    label: "Digital Platforms",
    headline:
      "High-converting company websites, client portals, and digital products built to earn trust.",
    focusTag: "Websites • Client Portals • Dashboards",
    outcome: "A polished digital presence ready for customers & investors",
  },
  {
    id: "cloud",
    index: "02",
    label: "IT & Cloud Systems",
    headline:
      "Reliable hosting, secure business infrastructure, and smooth day-to-day system performance.",
    focusTag: "Cloud Setup • Security • Uptime",
    outcome: "Dependable systems that stay online as you grow",
  },
  {
    id: "automation",
    index: "03",
    label: "Workflow Automation",
    headline:
      "Streamlined business processes and smart AI tools that save your team hours every week.",
    focusTag: "Process Automation • AI Assistants",
    outcome: "Faster operations with less manual overhead",
  },
  {
    id: "advisory",
    index: "04",
    label: "IT Advisory",
    headline:
      "Clear, executive-level technology guidance so your business makes smart IT investments.",
    focusTag: "Digital Strategy • System Audits",
    outcome: "Confident decisions without technical guesswork",
  },
];

const HERO_PILLARS = [
  {
    label: "WHAT WE DO",
    value: "Digital & IT Solutions",
  },
  {
    label: "OUR PROMISE",
    value: "Reliable & Scalable",
  },
  {
    label: "HOW WE WORK",
    value: "Direct & Transparent",
  },
  {
    label: "HEADQUARTERS",
    value: "Lagos • Serving Globally",
  },
] as const;

export function HeroSection() {
  const [activeDisciplineId, setActiveDisciplineId] =
    useState<string>("platforms");
  const activeDiscipline =
    DISCIPLINES.find((d) => d.id === activeDisciplineId) ?? DISCIPLINES[0];

  return (
    <section
      id="overview"
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-between overflow-hidden bg-signal bg-dot-matrix-dark text-ink"
    >
      <Container className="relative flex flex-1 flex-col justify-between pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-20">
        {/* Top Business Trust & Client Bar */}
        <div className="hero-stagger-1 flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5 font-mono text-[11px] uppercase tracking-widest text-ink/75">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="status-dot-pulse h-2 w-2 rounded-full bg-ink"
            />
            <span>0906 TECHNOLOGIES — DIGITAL &amp; IT SOLUTIONS</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white/40 px-3 py-1 font-semibold text-ink">
            ENTERPRISE &amp; SME DIGITAL PARTNER
          </span>
        </div>

        {/* Main Asymmetric 2-Column Editorial Hero */}
        <div className="my-auto py-12 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            {/* Left: Monumental Display Headline */}
            <div className="lg:col-span-7">
              <h1 className="hero-stagger-1 text-[3.1rem] leading-[0.95] font-bold tracking-[-0.04em] text-ink sm:text-[4.5rem] lg:text-[5.25rem]">
                Building reliable digital systems for modern businesses.
              </h1>
            </div>

            {/* Right: Business Value Prop + Pill CTAs */}
            <div className="hero-stagger-2 lg:col-span-5 lg:pb-2">
              <p className="max-w-md text-base leading-relaxed font-medium text-ink/85 sm:text-[17px]">
                <strong className="font-bold text-ink">
                  {COMPANY_PROFILE.name}
                </strong>{" "}
                helps ambitious businesses launch high-performing digital
                platforms, streamline operations, and elevate their IT
                experience without complexity.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="btn-shine inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-light transition-transform duration-200 hover:-translate-y-0.5 hover:bg-ink/90"
                >
                  <span>Do business with us</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>

                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-ink/25 bg-transparent px-5 py-3 font-mono text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-ink/5"
                >
                  <span>{COMPANY_PROFILE.phone}</span>
                  <span className="rounded border border-ink/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-ink/75">
                    DIRECT
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Business Solutions Explorer */}
          <div className="hero-stagger-3 mt-14 rounded-2xl border border-ink/15 bg-ink/5 p-4 backdrop-blur-xs sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Business solutions"
                className="flex flex-wrap gap-2"
              >
                {DISCIPLINES.map((item) => {
                  const selected = item.id === activeDisciplineId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveDisciplineId(item.id)}
                      className={cn(
                        "inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-all duration-150",
                        selected
                          ? "bg-ink text-signal shadow-sm"
                          : "border border-ink/15 bg-transparent text-ink/80 hover:border-ink/40 hover:text-ink"
                      )}
                    >
                      <span className="opacity-65">{item.index}.</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink/80 lg:justify-end">
                <span className="rounded border border-ink/15 bg-white/50 px-3 py-1 font-semibold text-ink">
                  {activeDiscipline.focusTag}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-2 border-t border-ink/12 pt-3.5 text-sm sm:flex-row sm:items-center">
              <p className="font-medium text-ink">
                {activeDiscipline.headline}
              </p>
              <span className="shrink-0 font-mono text-xs font-semibold text-ink/75">
                &rarr; {activeDiscipline.outcome}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Hairline Spec Strip */}
        <dl className="hero-stagger-4 grid grid-cols-2 border-t border-ink/15 pt-7 md:grid-cols-4">
          {HERO_PILLARS.map((item, idx) => (
            <div
              key={item.label}
              className={`py-2 ${
                idx > 0 ? "md:border-l md:border-ink/15 md:pl-6" : ""
              } ${idx % 2 === 1 ? "border-l border-ink/15 pl-5 md:pl-6" : "pr-4"}`}
            >
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-widest text-ink/60">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-sm font-bold tracking-tight text-ink sm:text-base">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Dual-Layer Kinetic Horizon Transition */}
      <div
        aria-hidden="true"
        className="relative h-24 w-full overflow-hidden bg-signal sm:h-28"
      >
        <svg
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="kinetic-wave-strip-slow absolute inset-0 h-full w-[calc(100%+320px)] opacity-35"
        >
          <path
            d="M0 70 Q 160 20, 320 70 T 640 70 T 960 70 T 1280 70 T 1600 70 T 1920 70 L 1920 120 L 0 120 Z"
            fill="#111311"
          />
        </svg>
        <svg
          viewBox="0 0 1600 120"
          preserveAspectRatio="none"
          className="kinetic-wave-strip absolute inset-0 h-full w-[calc(100%+320px)]"
        >
          <path
            d="M0 84 Q 120 36, 240 84 T 480 84 T 720 84 T 960 84 T 1200 84 T 1440 84 T 1680 84 T 1920 84 L 1920 120 L 0 120 Z"
            fill="#080a08"
          />
        </svg>
      </div>
    </section>
  );
}
