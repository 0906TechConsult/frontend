"use client";

import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { FAQ_ITEMS } from "@/data/company";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <Section id="faq" surface="light" containerSize="md">
      <Reveal>
        <SectionHeader
          theme="light"
          eyebrow="Common questions"
          title="Start with the questions on your mind."
        />
      </Reveal>

      <Reveal delayMs={100}>
        <div className="mt-10 divide-y divide-ink/10 rounded-xl border border-ink/12 bg-white shadow-xs">
          {FAQ_ITEMS.map((item, idx) => {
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
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-ink transition-colors hover:text-ink/75"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-ink-muted">
                        0{idx + 1}.
                      </span>
                      <span>{item.question}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-lg text-ink"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="pb-5 pl-8 text-sm leading-relaxed text-ink-muted"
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
