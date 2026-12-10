"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { CLIENT_PARTNERS, TRUST_HIGHLIGHTS } from "@/data/company";
import { cn } from "@/lib/cn";

export function PartnersTestimonialsSection() {
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);
  const currentHighlight = TRUST_HIGHLIGHTS[activeQuoteIndex];

  return (
    <Section id="partners" surface="dark">
      {/* 1. Streamlined Trusted Partners & Ecosystem Strip (No bulky cards) */}
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Clients &amp; Ecosystem
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              Trusted partnerships &amp; proven platforms.
            </h2>
          </div>
          <ButtonLink href="/contact" variant="outline" size="sm">
            Become a partner &rarr;
          </ButtonLink>
        </div>

        <div className="mt-8 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {CLIENT_PARTNERS.map((partner) => (
            <div
              key={partner.name}
              className="flex flex-col justify-between p-5 transition-colors hover:bg-hover-surface sm:p-6"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-light-muted">
                  {partner.category}
                </p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-light">
                  {partner.name}
                </p>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-light-muted">
                {partner.summary}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* 2. Distinct, Story-Driven Client Confidence Spotlight */}
      <Reveal delayMs={100}>
        <div className="mt-14 rounded-2xl border border-line bg-surface p-6 sm:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                Client Story
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-light">
                Built on trust and accountability.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-light-muted">
                We measure success by how smoothly your business runs after
                launch.
              </p>

              {/* Story Switcher Controls */}
              <div className="mt-6 flex items-center gap-2">
                {TRUST_HIGHLIGHTS.map((item, idx) => {
                  const selected = idx === activeQuoteIndex;
                  return (
                    <button
                      key={item.attribution}
                      type="button"
                      onClick={() => setActiveQuoteIndex(idx)}
                      aria-label={`View story from ${item.attribution}`}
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
                <blockquote className="mt-5 text-xl leading-snug font-medium tracking-tight text-light sm:text-2xl">
                  &ldquo;{currentHighlight.quote}&rdquo;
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
