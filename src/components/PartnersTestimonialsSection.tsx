"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CLIENT_PARTNERS, TRUST_HIGHLIGHTS } from "@/data/company";
import { cn } from "@/lib/cn";

export function PartnersTestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentHighlight = TRUST_HIGHLIGHTS[activeIndex];

  return (
    <Section id="partners" surface="dark">
      {/* 1. Interactive Clients & Active Engagements Strip */}
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Clients We Serve
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              Trusted by growing organizations across industries.
            </h2>
          </div>
          <ButtonLink href="/contact" variant="outline" size="sm">
            Work with us &rarr;
          </ButtonLink>
        </div>

        <div className="mt-8 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {CLIENT_PARTNERS.map((partner, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={partner.name}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative flex flex-col justify-between p-5 text-left transition-colors duration-200 sm:p-6",
                  isSelected
                    ? "bg-hover-surface"
                    : "hover:bg-hover-surface/60"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-0 right-0 left-0 h-0.5 bg-signal transition-transform duration-300 origin-left",
                    isSelected ? "scale-x-100" : "scale-x-0"
                  )}
                />
                <div>
                  <p
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-widest transition-colors",
                      isSelected ? "text-signal" : "text-light-muted"
                    )}
                  >
                    {partner.category}
                  </p>
                  <p className="mt-2 text-lg font-semibold tracking-tight text-light">
                    {partner.name}
                  </p>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-light-muted">
                  {partner.summary}
                </p>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* 2. Distinct Client Engagement Spotlight */}
      <Reveal delayMs={100}>
        <div className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                Client Impact
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-light">
                Real work. Measurable clarity.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-light-muted">
                Select any client above or switch below to see how we help
                organizations modernize and grow.
              </p>

              {/* Story Switcher Controls */}
              <div className="mt-6 flex items-center gap-2">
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
                          ? "w-8 bg-signal"
                          : "w-2 bg-line-strong hover:bg-light-muted"
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <div className="border-t border-line pt-6 lg:col-span-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <figure key={currentHighlight.attribution} className="panel-fade-in">
                <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                  {currentHighlight.tag}
                </span>
                <blockquote className="mt-5 text-lg leading-relaxed font-medium tracking-tight text-light sm:text-xl lg:text-2xl">
                  {currentHighlight.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-emerald"
                  />
                  <div>
                    <span className="text-sm font-semibold text-light">
                      {currentHighlight.attribution}
                    </span>
                    <span className="mx-2 text-light-muted">•</span>
                    <span className="text-xs text-light-muted">
                      {currentHighlight.role}
                    </span>
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
