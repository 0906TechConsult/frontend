"use client";

import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
} from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import {
  CASE_STUDIES,
  CLIENT_PARTNERS,
  TRUST_HIGHLIGHTS,
} from "@/data/company";
import { cn } from "@/lib/cn";

const CLIENT_SLUGS = [
  "dexta-africa",
  "claudygod-music-ministry",
  "wisdom-church",
  "merp-services",
] as const;

function ClientBrandMark({ index }: { index: number }) {
  switch (index) {
    case 0: // Dexta Africa — Real Brand Logo
      return (
        <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/95 px-2.5 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/clients/dexta-africa.png"
            alt="Dexta Africa"
            className="h-6 w-auto max-w-28 object-contain"
          />
        </span>
      );
    case 1: // ClaudyGod Music & Ministry — Real Brand Logo
      return (
        <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/95 px-2 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/clients/claudygod.avif"
            alt="ClaudyGod Music & Ministry"
            className="h-7 w-auto max-w-28 object-contain"
          />
        </span>
      );
    case 2: // Wisdom Church — Real Brand Logo
      return (
        <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/95 px-2 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/clients/wisdom-church.avif"
            alt="Wisdom Church"
            className="h-7 w-auto max-w-28 object-contain"
          />
        </span>
      );
    default: // MERP Services — Real Brand Logo
      return (
        <span className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/95 px-2 py-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/clients/merp-services.png"
            alt="MERP Services"
            className="h-7 w-auto max-w-28 object-contain"
          />
        </span>
      );
  }
}

export function PartnersTestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const currentHighlight = TRUST_HIGHLIGHTS[activeIndex];
  const currentSlug = CLIENT_SLUGS[activeIndex] ?? "dexta-africa";
  const currentCase =
    CASE_STUDIES.find((c) => c.slug === currentSlug) ?? CASE_STUDIES[0];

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
      {/* 1. Header & Continuous Client Brand Rail */}
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-widest text-signal uppercase">
              Clients &amp; Testimonials
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              Trusted by ambitious organizations building for scale.
            </h2>
          </div>

          <ButtonLink
            href="/projects"
            variant="outline"
            size="sm"
            rightIcon={<ArrowRightIcon className="h-3.5 w-3.5" />}
          >
            View All
          </ButtonLink>
        </div>

        {/* Broadcast Logo Rail (pauses automatically on hover/focus) */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
          className="relative mt-8 overflow-hidden rounded-2xl border border-line bg-surface py-3.5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-surface to-transparent sm:w-24"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-surface to-transparent sm:w-24"
          />

          <div
            data-paused={isHovered ? "true" : "false"}
            className="ticker-track items-center gap-3.5 px-4"
          >
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1 ? "true" : undefined}
                className="flex shrink-0 items-center gap-3.5"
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
                        "group flex min-w-58 cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition-all duration-200 sm:min-w-66",
                        isSelected
                          ? "border-signal bg-signal-soft text-light"
                          : "border-line bg-canvas/60 text-light-muted hover:border-signal/60 hover:bg-hover-surface hover:text-light"
                      )}
                    >
                      <ClientBrandMark index={idx} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold tracking-tight text-light">
                            {partner.name}
                          </p>
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                            />
                          )}
                        </div>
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

      {/* 2. Borderless Client-Voice Testimonial Stage */}
      <Reveal delayMs={100}>
        <div className="mt-10 grid gap-8 border-t border-line pt-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="flex items-center gap-3">
              <ClientBrandMark index={activeIndex} />
              <div>
                <p className="font-mono text-[11px] tracking-widest text-emerald uppercase">
                  0{activeIndex + 1} / 0{TRUST_HIGHLIGHTS.length} •{" "}
                  {currentCase.industry}
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-light">
                  {currentHighlight.attribution}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous client testimonial"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-light transition-colors duration-200 hover:border-signal hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next client testimonial"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-light transition-colors duration-200 hover:border-signal hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <div className="ml-2 flex items-center gap-1.5">
                {TRUST_HIGHLIGHTS.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.attribution}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View testimonial from ${item.attribution}`}
                      className={cn(
                        "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                        selected
                          ? "w-6 bg-signal"
                          : "w-1.5 bg-line-strong hover:bg-light-muted"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <figure key={currentHighlight.attribution} className="panel-fade-in">
              <blockquote className="text-lg leading-normal font-medium tracking-tight text-light sm:text-2xl">
                &ldquo;{currentHighlight.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-4 font-mono text-xs text-light-muted">
                —{" "}
                <span className="font-semibold text-light">
                  {currentHighlight.attribution}
                </span>{" "}
                <span className="mx-1.5">•</span> {currentHighlight.role}
              </figcaption>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {currentCase.outcomes?.slice(0, 2).map((outcome) => (
                    <span
                      key={outcome}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-light-muted"
                    >
                      <CheckIcon className="h-3.5 w-3.5 text-emerald" />
                      <span>{outcome}</span>
                    </span>
                  ))}
                </div>

                <Link
                  href={`/projects/${currentSlug}`}
                  className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-signal transition-colors hover:text-light"
                >
                  <span>View Project</span>
                  <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </figure>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
