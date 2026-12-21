"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

interface ServiceCategory {
  id: string;
  label: string;
  summary: string;
  image: string;
  imageAlt: string;
}

interface ServiceGroup {
  id: string;
  title: string;
  items: ServiceCategory[];
}

const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: "digital-products",
    title: "Digital Products",
    items: [
      {
        id: "web-platforms",
        label: "Websites & Web Apps",
        summary: "Company websites, custom web applications, and booking platforms",
        image: "/images/studio-team.jpg",
        imageAlt: "0906 Technologies team designing websites and web applications",
      },
      {
        id: "portals-elearning",
        label: "Client & E-Learning Portals",
        summary: "Customer portals, member dashboards, and online learning systems",
        image: "/images/advisory-session.jpg",
        imageAlt: "Client portal and digital learning platform planning session",
      },
      {
        id: "mobile-apps",
        label: "Standalone Mobile Apps",
        summary:
          "Dedicated iOS and Android apps built standalone or connected to your existing systems",
        image: "/images/mobile-apps.jpg",
        imageAlt: "Standalone mobile application design and engineering workspace",
      },
    ],
  },
  {
    id: "operations-growth",
    title: "Operations, Growth & Support",
    items: [
      {
        id: "automation-systems",
        label: "Workflow & Systems Automation",
        summary: "Connected business tools, automated reporting, and process sync",
        image: "/images/workflow-systems.jpg",
        imageAlt: "Automated business workflow and reporting dashboard",
      },
      {
        id: "growth-marketing",
        label: "Digital Marketing & Visibility",
        summary: "Email marketing, audience engagement, and digital growth",
        image: "/images/digital-marketing.jpg",
        imageAlt: "Digital marketing and campaign engagement workspace",
      },
      {
        id: "advisory-cloud",
        label: "IT Advisory & Cloud Care",
        summary: "Technology strategy, secure hosting, backups, and ongoing care",
        image: "/images/cloud-infrastructure.jpg",
        imageAlt: "Managed cloud infrastructure and reliability operations",
      },
    ],
  },
];

const SERVICE_CATEGORIES: ServiceCategory[] = SERVICE_GROUPS.flatMap(
  (group) => group.items
);

export function SmartOperationsSection() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["web-platforms"]);
  const [frontIndex, setFrontIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const toggleService = (id: string, idx: number) => {
    setFrontIndex(idx);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  useEffect(() => {
    if (isPaused) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timer = setInterval(() => {
      setFrontIndex((prev) => (prev + 1) % SERVICE_CATEGORIES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeServices = useMemo(
    () => SERVICE_CATEGORIES.filter((s) => selectedIds.includes(s.id)),
    [selectedIds]
  );

  const contactHref = useMemo(() => {
    const scopeParam = activeServices.map((s) => s.label).join(", ");
    return `/contact?scope=${encodeURIComponent(scopeParam)}`;
  }, [activeServices]);

  // Build the 3 visible stacked cards (front, middle, back)
  const stackedCards = useMemo(() => {
    const total = SERVICE_CATEGORIES.length;
    return [0, 1, 2].map((offset) => {
      const idx = (frontIndex + offset) % total;
      return {
        offset,
        item: SERVICE_CATEGORIES[idx],
        isSelected: selectedIds.includes(SERVICE_CATEGORIES[idx].id),
      };
    });
  }, [frontIndex, selectedIds]);

  return (
    <Section id="smart-operations" surface="dark">
      <Reveal>
        <SectionHeader
          eyebrow="Project Scope"
          title="Tell us what your business needs."
          description="Select the areas you want help with below—your choices carry directly into our contact form so you never have to repeat yourself."
        />
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Professionally Grouped Service Categories */}
        <Reveal delayMs={60} className="lg:col-span-6">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-signal uppercase">
                Build Your Request
              </p>

              <h3 className="mt-2 text-lg font-semibold tracking-tight text-light sm:text-xl">
                What can we help your organization with?
              </h3>

              <div className="mt-5 space-y-4">
                {SERVICE_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="font-mono text-[10px] font-medium tracking-widest text-light-muted uppercase">
                      {group.title}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.items.map((service) => {
                        const idx = SERVICE_CATEGORIES.findIndex(
                          (item) => item.id === service.id
                        );
                        const selected = selectedIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => toggleService(service.id, idx)}
                            aria-pressed={selected}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                              selected
                                ? "border-signal bg-signal-soft text-signal"
                                : "border-line bg-canvas text-light-muted hover:border-line-strong hover:text-light"
                            )}
                          >
                            {selected && <CheckIcon className="h-3.5 w-3.5" />}
                            <span>{service.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-line bg-canvas p-4 sm:p-5">
                <p className="font-mono text-[10px] tracking-widest text-emerald uppercase">
                  Selected Areas ({activeServices.length})
                </p>
                <ul className="mt-3 space-y-2.5">
                  {activeServices.map((service) => (
                    <li
                      key={service.id}
                      className="flex items-start gap-2.5 text-xs"
                    >
                      <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
                      <div>
                        <span className="font-semibold text-light">
                          {service.label}
                        </span>
                        <span className="text-light-muted">
                          {" "}
                          — {service.summary}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <p className="text-xs text-light-muted">
                Your selections carry over automatically.
              </p>
              <ButtonLink
                href={contactHref}
                variant="primary"
                size="md"
                rightIcon={<ArrowRightIcon className="h-4 w-4" />}
              >
                Request a Proposal
              </ButtonLink>
            </div>
          </div>
        </Reveal>

        {/* Right: Automated 3-Image Stacked Visual Deck */}
        <Reveal delayMs={120} className="lg:col-span-6">
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="relative pt-10 pb-2 sm:px-4"
          >
            <div
              className="relative h-80 w-full sm:h-96"
              style={{ position: "relative" }}
            >
              {[...stackedCards].reverse().map(({ offset, item, isSelected }) => {
                const isFront = offset === 0;
                const layerClasses =
                  offset === 0
                    ? "z-30 translate-y-0 scale-100 opacity-100"
                    : offset === 1
                      ? "z-20 -translate-y-5 scale-[0.95] opacity-85"
                      : "z-10 -translate-y-10 scale-[0.9] opacity-60";

                return (
                  <div
                    key={`${offset}-${item.id}`}
                    onClick={() => {
                      if (!isFront) {
                        setFrontIndex(
                          (prev) => (prev + offset) % SERVICE_CATEGORIES.length
                        );
                      }
                    }}
                    className={cn(
                      "absolute inset-0 overflow-hidden rounded-2xl border bg-surface transition-all duration-500 ease-out",
                      isFront
                        ? "border-line-strong"
                        : "cursor-pointer border-line",
                      layerClasses
                    )}
                  >
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="video-reel-motion object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/25 to-transparent"
                    />

                    {isFront && (
                      <div className="panel-fade-in absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full border border-white/20 bg-ink/75 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
                            {isSelected ? "Selected Scope" : "0906 Capability"}
                          </span>
                          <span className="font-mono text-[11px] text-white/80">
                            0{frontIndex + 1} / 0{SERVICE_CATEGORIES.length}
                          </span>
                        </div>
                        <h4 className="mt-3 text-lg font-semibold tracking-tight text-white sm:text-xl">
                          {item.label}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-white/85 sm:text-sm">
                          {item.summary}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Clean Stack Switcher Dots */}
            <div className="mt-5 flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-1.5">
                {SERVICE_CATEGORIES.map((service, idx) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setFrontIndex(idx)}
                    aria-label={`Preview ${service.label}`}
                    className={cn(
                      "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                      frontIndex === idx
                        ? "w-7 bg-signal"
                        : "w-1.5 bg-line-strong hover:bg-light-muted"
                    )}
                  />
                ))}
              </div>
              <span className="font-mono text-[11px] text-light-muted">
                Click any layer or pill to preview
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
