"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Section, SectionHeader } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

interface ShowcaseItem {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  tags: string[];
  businessBenefits: string[];
  outcome: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "platforms",
    index: "01",
    category: "Digital Presence",
    title: "Modern Websites & Customer Portals",
    summary:
      "First impressions matter. We craft fast, mobile-ready websites, client portals, and booking platforms that make your business look authoritative and easy to work with.",
    tags: ["Company Websites", "Client Portals", "Mobile Ready"],
    businessBenefits: [
      "Clear messaging tailored to your target customers",
      "Fast page loads across mobile and desktop devices",
      "Built-in inquiry forms that capture leads reliably",
      "Accessible, polished design that elevates your brand",
    ],
    outcome: "A digital presence that wins trust and converts clients",
  },
  {
    id: "consultancy",
    index: "02",
    category: "IT Advisory",
    title: "Practical IT & Digital Strategy",
    summary:
      "Not sure which software, cloud provider, or system upgrade your business actually needs? We give you clear, honest advice so you invest in tools that deliver real return.",
    tags: ["IT Roadmaps", "System Reviews", "Vendor Guidance"],
    businessBenefits: [
      "Unbiased assessment of your current IT setup",
      "Clear recommendations explained in plain English",
      "Step-by-step rollout plans aligned with your budget",
      "Direct access to senior leadership whenever needed",
    ],
    outcome: "Confident technology decisions without wasted spend",
  },
  {
    id: "cloud",
    index: "03",
    category: "Operations & Uptime",
    title: "Dependable Cloud & System Reliability",
    summary:
      "Downtime costs revenue and credibility. We configure secure cloud hosting, automated backups, and monitoring so your business runs smoothly every single day.",
    tags: ["Secure Hosting", "Automated Backups", "24/7 Monitoring"],
    businessBenefits: [
      "Protected customer and company data",
      "Automated backups and rapid recovery readiness",
      "Smooth updates with zero disruption to your team",
      "Predictable performance as traffic and usage grow",
    ],
    outcome: "Peace of mind that your business systems stay online",
  },
  {
    id: "automation",
    index: "04",
    category: "Efficiency",
    title: "Smart Workflow & AI Automation",
    summary:
      "Free your team from repetitive copy-pasting and manual follow-ups. We connect your business tools and introduce practical AI workflows that save hours every week.",
    tags: ["Workflow Sync", "AI Assistants", "Time Savings"],
    businessBenefits: [
      "Instant routing of client inquiries and requests",
      "Automated reporting and document processing",
      "Seamless connection between email, CRM, and operations",
      "Human-in-the-loop control so you stay in charge",
    ],
    outcome: "More output from your team with less manual effort",
  },
];

export function ScrollShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveIndex(idx);
            }
          }
        },
        {
          rootMargin: "-35% 0px -45% 0px",
          threshold: 0.1,
        }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const activeItem = SHOWCASE_ITEMS[activeIndex];

  return (
    <Section
      id="showcase"
      surface="light"
      className="bg-engineering-grid-light"
    >
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeader
          theme="light"
          eyebrow="02 // Digital & IT Experience"
          title="Everything your business needs to operate digitally."
          description="Partnering with ambitious businesses to keep technology simple, dependable, and aligned with your commercial goals."
        />
        <ButtonLink href="/capabilities" variant="dark" size="md">
          Explore All Services &rarr;
        </ButtonLink>
      </div>

      <div className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Scrollable Business Chapters */}
        <div className="space-y-6 lg:col-span-6">
          {SHOWCASE_ITEMS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "w-full rounded-xl border p-6 text-left transition-all duration-300",
                    isActive
                      ? "border-ink bg-white shadow-lg shadow-black/5"
                      : "border-ink/12 bg-white/65 opacity-75 hover:opacity-100"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "rounded px-2.5 py-1 font-mono text-xs font-semibold",
                        isActive
                          ? "bg-signal text-ink"
                          : "bg-ink/8 text-ink-muted"
                      )}
                    >
                      {item.index}
                    </span>
                    <span className="font-mono text-xs text-ink-muted">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                    {item.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-ink/12 bg-editorial px-2.5 py-1 font-mono text-[11px] text-ink"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Business Value Preview */}
        <div className="lg:sticky lg:top-28 lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-ink/15 bg-[#080a08] text-light shadow-2xl shadow-black/20">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#111311] px-5 py-3.5">
              <span className="font-mono text-xs uppercase tracking-wider text-signal">
                {activeItem.category}
              </span>
              <span className="font-mono text-[11px] text-light-muted">
                [{activeItem.index}/04]
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-linear-to-r from-signal to-emerald transition-all duration-500 ease-out"
                  style={{
                    width: `${((activeIndex + 1) / SHOWCASE_ITEMS.length) * 100}%`,
                  }}
                />
              </div>

              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                What Your Business Gets
              </p>
              <h4 className="mt-2 text-2xl font-semibold tracking-tight text-light">
                {activeItem.title}
              </h4>

              <ul className="mt-6 space-y-3 rounded-xl border border-white/10 bg-[#111311] p-5 text-sm leading-relaxed">
                {activeItem.businessBenefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 font-mono text-xs font-bold text-signal"
                    >
                      ✓
                    </span>
                    <span className="text-light/90">{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs">
                <span className="font-mono text-light-muted">Result:</span>
                <span className="font-medium text-emerald">
                  {activeItem.outcome}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
