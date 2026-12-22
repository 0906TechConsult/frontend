"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { validateStrictEmail, validateStrictPhone } from "@/lib/validation";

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

const WHATSAPP_NUMBER = "2348086392101";

export function SmartOperationsSection() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["web-platforms"]);
  const [frontIndex, setFrontIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Inline Ticket Request State
  const [step, setStep] = useState<"scope" | "ticket" | "confirmed">("scope");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketCode, setTicketCode] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState(false);
  const idempotencyRef = useRef<string | null>(null);

  // Scroll Parallax State for Framed Visual Showcase
  const deckRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const el = deckRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(
        -1,
        Math.min(1, (center - viewportH / 2) / (viewportH * 0.65))
      );
      setScrollProgress(normalized);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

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

  const activeVisual = SERVICE_CATEGORIES[frontIndex] ?? SERVICE_CATEGORIES[0];

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);

    if (name.trim().length < 2) {
      setTicketError("Please enter your full name.");
      return;
    }
    const emailErr = validateStrictEmail(email);
    if (emailErr) {
      setTicketError(emailErr);
      return;
    }
    const phoneErr = validateStrictPhone(phone, false);
    if (phoneErr) {
      setTicketError(phoneErr);
      return;
    }

    if (!idempotencyRef.current) {
      idempotencyRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `tkt-${Date.now()}`;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          phone: phone.trim(),
          notes: notes.trim(),
          selectedAreas: activeServices.map((s) => s.label),
          idempotencyKey: idempotencyRef.current,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        ticketCode?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setTicketError(
          json.error ?? "Unable to submit ticket right now. Please try again."
        );
        return;
      }
      setTicketCode(json.ticketCode ?? "TKT-LOGGED");
      setStep("confirmed");
      idempotencyRef.current = null;
    } catch {
      setTicketError("Network error while creating ticket. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewTicket = () => {
    setStep("scope");
    setName("");
    setEmail("");
    setCompany("");
    setPhone("");
    setNotes("");
    setTicketError(null);
    setTicketCode("");
    idempotencyRef.current = null;
  };

  const handleCopyTicket = async () => {
    if (!ticketCode) return;
    try {
      await navigator.clipboard.writeText(ticketCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  const whatsappFollowupHref = useMemo(() => {
    const scope = activeServices.map((s) => s.label).join(", ");
    const msg = `Hello 0906 Technologies, I just submitted service ticket ${ticketCode} for: ${scope}.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [activeServices, ticketCode]);

  return (
    <Section id="smart-operations" surface="dark">
      <Reveal>
        <SectionHeader
          eyebrow="Project Scope"
          title="Tell us what your business needs."
          description="Configure the digital products and operational systems your organization requires to accelerate delivery."
        />
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Scope Selector -> Inline Service Ticket Flow */}
        <Reveal delayMs={60} className="lg:col-span-6">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8">
            {step === "scope" && (
              <>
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
                                {selected && (
                                  <CheckIcon className="h-3.5 w-3.5" />
                                )}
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
                    Receive a tailored consultation from our team.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                    onClick={() => setStep("ticket")}
                  >
                    Submit Request
                  </Button>
                </div>
              </>
            )}

            {step === "ticket" && (
              <form
                onSubmit={handleSubmitTicket}
                className="panel-fade-in space-y-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-signal uppercase">
                      Complete Request
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-light">
                      Where should our team reach you?
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketError(null);
                      setStep("scope");
                    }}
                    className="cursor-pointer rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[11px] text-light-muted transition-colors hover:border-line-strong hover:text-light"
                  >
                    &larr; Back
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeServices.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] text-signal"
                    >
                      <CheckIcon className="h-3 w-3" />
                      {s.label}
                    </span>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ticket-name"
                      className="block text-xs font-medium text-light"
                    >
                      Full name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="ticket-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ticket-email"
                      className="block text-xs font-medium text-light"
                    >
                      Work email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="ticket-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ticket-phone"
                      className="block text-xs font-medium text-light"
                    >
                      Phone / WhatsApp (optional)
                    </label>
                    <input
                      id="ticket-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ticket-company"
                      className="block text-xs font-medium text-light"
                    >
                      Organization (optional)
                    </label>
                    <input
                      id="ticket-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Company name"
                      className="mt-1.5 block min-h-10 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
                    />
                  </div>
                </div>

                {ticketError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
                    {ticketError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
                  <span className="text-xs text-light-muted">
                    Response within 1 business day
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={submitting}
                    rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                  >
                    {submitting ? "Sending..." : "Submit Request"}
                  </Button>
                </div>
              </form>
            )}

            {step === "confirmed" && (
              <div className="panel-fade-in space-y-5 py-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                    Request Confirmed
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTicket}
                    className="cursor-pointer rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-light-muted transition-colors hover:border-signal hover:text-light"
                  >
                    {copiedCode ? "Copied ✓" : `Ref: ${ticketCode}`}
                  </button>
                </div>

                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-light">
                    Request {ticketCode} received.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-light-muted">
                    Thank you. Our team has received your selected scope and
                    will reach out within one business day.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="font-mono text-[10px] tracking-widest text-light-muted uppercase">
                    Selected Scope ({activeServices.length})
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-light">
                    {activeServices.map((s) => s.label).join(" • ")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <a
                    href={whatsappFollowupHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-4 py-2 font-mono text-xs font-semibold text-emerald transition-colors hover:bg-emerald/20"
                  >
                    Continue on WhatsApp &nearr;
                  </a>
                  <button
                    type="button"
                    onClick={handleNewTicket}
                    className="cursor-pointer font-mono text-xs font-medium text-light-muted hover:text-light"
                  >
                    Start New Request
                  </button>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* Right: Framed 60fps Scroll-Parallax Visual Showcase */}
        <Reveal delayMs={120} className="lg:col-span-6">
          <div
            ref={deckRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="relative h-96 w-full overflow-hidden rounded-2xl border border-line bg-surface sm:h-112"
            style={{ position: "relative" }}
          >
            <div
              className="absolute inset-0 will-change-transform"
              style={{
                transform: `scale(1.18) translate3d(0, ${(scrollProgress * -36).toFixed(1)}px, 0)`,
              }}
            >
              {SERVICE_CATEGORIES.map((item, idx) => {
                const isActive = idx === frontIndex;
                return (
                  <Image
                    key={item.id}
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={cn(
                      "object-cover object-center transition-opacity duration-700 ease-out",
                      isActive ? "opacity-100" : "pointer-events-none opacity-0"
                    )}
                  />
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/25 to-transparent"
            />

            <div
              key={activeVisual.id}
              className="panel-fade-in absolute right-0 bottom-0 left-0 p-6 sm:p-8"
            >
              <span className="inline-block rounded-full border border-white/20 bg-ink/75 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
                {selectedIds.includes(activeVisual.id)
                  ? "Selected Scope"
                  : "0906 Capability"}
              </span>
              <h4 className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {activeVisual.label}
              </h4>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/85 sm:text-sm">
                {activeVisual.summary}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
