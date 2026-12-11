"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CLIENT_PARTNERS, TRUST_HIGHLIGHTS } from "@/data/company";
import { cn } from "@/lib/cn";

const CLIENT_SLUGS = [
  "dexta-africa",
  "claudygod-music-ministry",
  "wisdom-church",
  "merp-services",
] as const;

function ClientBrandMark({ index }: { index: number }) {
  switch (index) {
    case 0: // Dexta Africa — Architectural Real Estate Mark
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="h-9 w-9 shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            className="stroke-current opacity-20"
            strokeWidth="1.5"
          />
          <path
            d="M9 24V15L18 9L27 15V24"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 24V18H22V24"
            className="stroke-signal"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 1: // ClaudyGod Music & Ministry — Acoustic Wave & Crest
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="h-9 w-9 shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            className="stroke-current opacity-20"
            strokeWidth="1.5"
          />
          <path
            d="M10 21V15M14 25V11M18 23V13M22 26V10M26 20V16"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="22" cy="10" r="2" className="fill-signal" />
        </svg>
      );
    case 2: // Wisdom Church — Radiant Arch & Pillar
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="h-9 w-9 shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            className="stroke-current opacity-20"
            strokeWidth="1.5"
          />
          <path
            d="M11 26V16C11 12.134 14.134 9 18 9C21.866 9 25 12.134 25 16V26"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M18 13V24M14 17.5H22"
            className="stroke-signal"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    default: // MERP Services — E-Learning Modules & Ascent
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="h-9 w-9 shrink-0"
        >
          <rect
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            className="stroke-current opacity-20"
            strokeWidth="1.5"
          />
          <rect
            x="9"
            y="20"
            width="6"
            height="6"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="15"
            y="14"
            width="6"
            height="12"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="21"
            y="9"
            width="6"
            height="17"
            rx="1.5"
            className="stroke-signal"
            strokeWidth="1.8"
          />
        </svg>
      );
  }
}

export function PartnersTestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const currentHighlight = TRUST_HIGHLIGHTS[activeIndex];
  const currentSlug = CLIENT_SLUGS[activeIndex] ?? "dexta-africa";

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + TRUST_HIGHLIGHTS.length) % TRUST_HIGHLIGHTS.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TRUST_HIGHLIGHTS.length);
  };

  return (
    <Section id="partners" surface="dark">
      {/* 1. TV-Style Smart Logo Marquee */}
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-widest text-signal uppercase">
              Clients We Serve
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              Trusted by growing organizations across industries.
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={
                isPaused ? "Resume client logo scroll" : "Pause client logo scroll"
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 font-mono text-[11px] font-medium text-light-muted transition-colors hover:border-signal hover:text-light"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isPaused ? "bg-light-muted" : "status-dot-pulse bg-emerald"
                )}
              />
              <span>{isPaused ? "Paused" : "Smart Scroll"}</span>
            </button>

            <ButtonLink href="/projects" variant="outline" size="sm">
              All Case Studies &rarr;
            </ButtonLink>
          </div>
        </div>

        {/* Continuous TV Smart Scroll Rail */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          className="relative mt-8 overflow-hidden rounded-2xl border border-line bg-surface py-4"
        >
          {/* Left & Right Broadcast Edge Fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-surface to-transparent sm:w-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-surface to-transparent sm:w-20"
          />

          <div
            data-paused={isPaused || isHovered ? "true" : "false"}
            className="ticker-track items-center gap-4 px-4"
          >
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1 ? "true" : undefined}
                className="flex shrink-0 items-center gap-4"
              >
                {CLIENT_PARTNERS.map((partner, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={`${dupIndex}-${partner.name}`}
                      type="button"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      onClick={() => setActiveIndex(idx)}
                      className={cn(
                        "group flex min-w-60 items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition-all duration-200 sm:min-w-68",
                        isSelected
                          ? "border-signal bg-signal-soft text-light shadow-sm"
                          : "border-line bg-canvas/70 text-light-muted hover:border-signal/60 hover:bg-hover-surface hover:text-light"
                      )}
                    >
                      <ClientBrandMark index={idx} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold tracking-tight text-light">
                          {partner.name}
                        </p>
                        <p
                          className={cn(
                            "truncate font-mono text-[10px] tracking-wider uppercase",
                            isSelected ? "text-signal" : "text-light-muted"
                          )}
                        >
                          {partner.category}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* 2. User-Centered Client Impact Spotlight */}
      <Reveal delayMs={100}>
        <div className="mt-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <ClientBrandMark index={activeIndex} />
                <div>
                  <p className="font-mono text-[11px] tracking-widest text-emerald uppercase">
                    Client Spotlight
                  </p>
                  <h3 className="text-lg font-semibold tracking-tight text-light">
                    {currentHighlight.attribution}
                  </h3>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-light-muted sm:text-sm">
                Click any client logo above or use the controls below to explore
                our work.
              </p>

              {/* Easy Keyboard & Touch Navigation Controls */}
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous client spotlight"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas text-xs text-light transition-colors hover:border-signal hover:text-signal"
                >
                  &larr;
                </button>

                <div className="flex items-center gap-1.5">
                  {TRUST_HIGHLIGHTS.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={item.attribution}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View engagement story for ${item.attribution}`}
                        className={cn(
                          "h-2 rounded-full transition-all duration-300",
                          selected
                            ? "w-7 bg-signal"
                            : "w-2 bg-line-strong hover:bg-light-muted"
                        )}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next client spotlight"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-canvas text-xs text-light transition-colors hover:border-signal hover:text-signal"
                >
                  &rarr;
                </button>
              </div>
            </div>

            <div className="border-t border-line pt-6 lg:col-span-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <figure key={currentHighlight.attribution} className="panel-fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                    {currentHighlight.tag}
                  </span>
                  <Link
                    href={`/projects/${currentSlug}`}
                    className="font-mono text-xs font-semibold text-signal transition-colors hover:text-light"
                  >
                    Read Case Study &rarr;
                  </Link>
                </div>

                <blockquote className="mt-4 text-base leading-relaxed font-medium tracking-tight text-light sm:text-xl">
                  {currentHighlight.quote}
                </blockquote>

                <figcaption className="mt-5 flex items-center gap-2.5 text-xs text-light-muted">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-emerald"
                  />
                  <span className="font-semibold text-light">
                    {currentHighlight.attribution}
                  </span>
                  <span>•</span>
                  <span>{currentHighlight.role}</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
