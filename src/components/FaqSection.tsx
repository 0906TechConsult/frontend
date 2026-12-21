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
          <p className="mt-4 text-base leading-relaxed text-light-muted">
            Everything business leaders typically ask before partnering with us
            on a web platform, mobile app, automation, or IT engagement.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm font-semibold text-light">
              Have a specific question about your project?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-light-muted">
              Speak directly with our team for a straightforward answer on scope,
              timelines, or support.
            </p>
            <div className="mt-5">
              <ButtonLink href="/contact" variant="contrast" size="sm">
                Ask us directly &rarr;
              </ButtonLink>
            </div>
          </div>
        </Reveal>

        {/* Right Smooth Animated Accordion Column */}
        <Reveal delayMs={100} className="lg:col-span-7">
          <div className="space-y-3">
            {items.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-xl border transition-colors duration-200",
                    isOpen
                      ? "border-signal/40 bg-surface"
                      : "border-line bg-surface/60 hover:border-line-strong hover:bg-surface"
                  )}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-light sm:px-6"
                    >
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-sm transition-transform duration-300",
                          isOpen
                            ? "rotate-45 border-signal bg-signal text-white"
                            : "border-line bg-surface-card text-light-muted"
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
                      <p className="px-5 pb-5 text-sm leading-relaxed text-light-muted sm:px-6">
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
