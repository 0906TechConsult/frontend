"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { FAQ_ITEMS, type FaqItem } from "@/data/company";
import { cn } from "@/lib/cn";

export function FaqSection({ faqs }: { faqs?: FaqItem[] }) {
  const items = faqs && faqs.length > 0 ? faqs : FAQ_ITEMS;
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <Section id="faq" surface="dark-elevated">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Left Sticky Executive Column */}
        <Reveal className="lg:sticky lg:top-28 lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-widest text-signal">
            Common Questions
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light text-balance sm:text-4xl">
            Clear answers before we get started.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-light-muted">
            Everything business leaders typically ask before partnering with us
            on a web platform, mobile app, automation, or IT engagement.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm font-semibold text-light">
              Need a tailored answer for your team?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-light-muted">
              Speak directly with our team for straightforward guidance on
              scope, timelines, or ongoing support.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ButtonLink href="/contact" variant="contrast" size="sm">
                Speak with Our Team &rarr;
              </ButtonLink>
              <ButtonLink href="/onboarding" variant="outline" size="sm">
                Register Business
              </ButtonLink>
            </div>
          </div>
        </Reveal>

        {/* Right Architectural Hairline-Divided Accordion */}
        <Reveal delayMs={100} className="lg:col-span-7">
          <div className="divide-y divide-line border-y border-line">
            {items.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              const indexLabel = String(idx + 1).padStart(2, "0");
              return (
                <div key={item.id} className="group">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left transition-colors sm:py-6"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest uppercase">
                          <span
                            className={cn(
                              "transition-colors",
                              isOpen ? "text-signal" : "text-light-muted"
                            )}
                          >
                            {indexLabel}
                          </span>
                          {item.category && (
                            <>
                              <span className="text-line-strong">/</span>
                              <span
                                className={cn(
                                  "transition-colors",
                                  isOpen ? "text-signal" : "text-light-muted"
                                )}
                              >
                                {item.category}
                              </span>
                            </>
                          )}
                        </div>
                        <span
                          className={cn(
                            "block text-base font-semibold tracking-tight transition-colors sm:text-lg",
                            isOpen
                              ? "text-light"
                              : "text-light/90 group-hover:text-light"
                          )}
                        >
                          {item.question}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-sm transition-all duration-300",
                          isOpen
                            ? "rotate-45 border-signal bg-signal text-white"
                            : "border-line bg-surface text-light-muted group-hover:border-line-strong group-hover:text-light"
                        )}
                      >
                        +
                      </span>
                    </button>
                  </h3>

                  {/* Smooth CSS Grid-Row Height Transition */}
                  <div
                    id={panelId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-6 text-sm leading-relaxed text-light-muted sm:text-[15px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
