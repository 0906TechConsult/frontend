"use client";

import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { FAQ_ITEMS } from "@/data/company";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <Section id="faq" surface="dark" containerSize="md">
      <Reveal>
        <SectionHeader
          eyebrow="Frequently Asked Questions"
          title="Clear answers before we get started."
        />
      </Reveal>

      <Reveal delayMs={100}>
        <div className="mt-10 divide-y divide-line rounded-xl border border-line bg-surface shadow-xs">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            return (
              <div key={item.id} className="px-6 py-2">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-light transition-colors hover:text-light/75"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-lg text-light"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="pb-5 text-sm leading-relaxed text-light-muted"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}
