"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import type {
  ClientOnboardingRecord,
  OnboardingInviteRecord,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";

const SCOPE_OPTIONS = [
  "Company Website & Portal",
  "Mobile Application",
  "E-Learning Platform",
  "Email Marketing & CRM",
  "IT & Digital Advisory",
  "Workflow Automation",
  "Cloud Hosting & Reliability",
] as const;

const INDUSTRY_OPTIONS = [
  "Real Estate",
  "Media & Ministry",
  "Corporate Training & Education",
  "Financial Services",
  "Retail & E-Commerce",
  "Healthcare & Wellness",
  "Professional Services",
  "Other",
] as const;

const TIMELINE_OPTIONS = [
  "Immediate (Within 2 weeks)",
  "1 – 2 Months",
  "3 – 6 Months",
  "Flexible / Exploring Options",
] as const;

const BUDGET_OPTIONS = [
  "Starter / Advisory",
  "Growth Platform",
  "Full Digital Transformation",
  "Prefer to Discuss on Call",
] as const;

export function OnboardingForm() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite")?.trim() ?? "";
  const scopeParam = searchParams.get("scope")?.trim() ?? "";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [inviteInfo, setInviteInfo] = useState<OnboardingInviteRecord | null>(
    null
  );

  // Step 1: Company & Contact
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("Real Estate");
  const [website, setWebsite] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [location, setLocation] = useState("");

  // Step 2: Project Scope & Goals
  const [projectScope, setProjectScope] = useState<string[]>(() => {
    if (scopeParam) {
      const requested = scopeParam
        .split(",")
        .map((s) => s.trim())
        .filter((s) =>
          (SCOPE_OPTIONS as readonly string[]).includes(s)
        );
      if (requested.length > 0) return requested;
    }
    return ["Company Website & Portal"];
  });
  const [goals, setGoals] = useState("");
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [budgetTier, setBudgetTier] = useState<string>(BUDGET_OPTIONS[1]);

  // Step 3: Opt-in & Submission
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ClientOnboardingRecord | null>(
    null
  );

  useEffect(() => {
    if (!inviteToken) return;
    let active = true;
    async function loadInvite() {
      try {
        const res = await fetch(
          `/api/onboarding?invite=${encodeURIComponent(inviteToken)}`
        );
        const json = (await res.json()) as {
          ok?: boolean;
          data?: OnboardingInviteRecord;
        };
        if (active && res.ok && json.ok && json.data) {
          setInviteInfo(json.data);
          if (json.data.company_name) setCompanyName(json.data.company_name);
          if (json.data.contact_email) setContactEmail(json.data.contact_email);
          if (
            Array.isArray(json.data.preset_scope) &&
            json.data.preset_scope.length > 0
          ) {
            setProjectScope(json.data.preset_scope);
          }
        }
      } catch {
        // Non-blocking: client can still complete registration manually
      }
    }
    void loadInvite();
    return () => {
      active = false;
    };
  }, [inviteToken]);

  const toggleScope = (item: string) => {
    setProjectScope((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  };

  const handleNextStep = () => {
    setError(null);
    if (step === 1) {
      if (companyName.trim().length < 2) {
        setError("Please enter your company or organization name.");
        return;
      }
      if (contactName.trim().length < 2) {
        setError("Please enter the primary contact name.");
        return;
      }
      if (!contactEmail.includes("@")) {
        setError("Please enter a valid work email address.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (projectScope.length === 0) {
        setError("Please select at least one area you need help with.");
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invite_token: inviteToken,
          company_name: companyName.trim(),
          industry,
          website: website.trim(),
          contact_name: contactName.trim(),
          contact_email: contactEmail.trim().toLowerCase(),
          contact_phone: contactPhone.trim(),
          location: location.trim(),
          project_scope: projectScope,
          goals: goals.trim(),
          timeline,
          budget_tier: budgetTier,
          marketing_opt_in: marketingOptIn,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: ClientOnboardingRecord;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error ?? "Unable to complete registration.");
        return;
      }
      setSubmitted(json.data);
    } catch {
      setError("Network error while submitting your business registration.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Section surface="dark-elevated">
        <div className="mx-auto max-w-2xl rounded-2xl border border-emerald/40 bg-surface p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald/40 bg-emerald/15 text-emerald">
            <CheckIcon className="h-6 w-6" />
          </div>
          <p className="mt-5 font-mono text-xs tracking-widest text-emerald uppercase">
            Business Registered
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
            Welcome aboard, {submitted.company_name}.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
            Your company profile and project scope have been logged with 0906
            Technologies. Our team will review your goals and reach out to{" "}
            <strong className="text-light">{submitted.contact_email}</strong>{" "}
            within one business day.
          </p>

          <div className="mt-6 rounded-xl border border-line bg-canvas p-4 text-left text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-mono text-light-muted">REFERENCE ID</span>
              <span className="font-mono font-semibold text-light">
                {submitted.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2">
              <span className="font-mono text-light-muted">STATUS</span>
              <span className="font-mono font-semibold text-signal uppercase">
                {submitted.status}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/" variant="primary" size="md">
              Return to Overview
            </ButtonLink>
            <ButtonLink href="/projects" variant="outline" size="md">
              Explore Our Work
            </ButtonLink>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section surface="dark-elevated">
      <div className="mx-auto max-w-4xl">
        {inviteInfo && (
          <Reveal>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-signal/40 bg-signal-soft px-5 py-4">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-signal uppercase">
                  Personalized Onboarding Link
                </p>
                <p className="mt-0.5 text-sm font-medium text-light">
                  Prepared for{" "}
                  <strong>{inviteInfo.company_name || "your organization"}</strong>
                  {inviteInfo.notes ? ` — ${inviteInfo.notes}` : ""}
                </p>
              </div>
              <span className="rounded-full border border-signal/30 bg-canvas px-3 py-1 font-mono text-[11px] text-signal">
                Verified Invite
              </span>
            </div>
          </Reveal>
        )}

        {/* 3-Step Progress Header */}
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            { num: 1, title: "Company Details", sub: "Organization & contact" },
            { num: 2, title: "Project Scope", sub: "Services, goals & timeline" },
            { num: 3, title: "Review & Register", sub: "Confirm & submit" },
          ].map((item) => {
            const active = step === item.num;
            const done = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => {
                  if (item.num < step) setStep(item.num as 1 | 2 | 3);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                  active
                    ? "border-signal bg-surface"
                    : done
                      ? "cursor-pointer border-emerald/40 bg-surface/60"
                      : "border-line bg-canvas/50 opacity-70"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold",
                    active
                      ? "bg-signal text-white"
                      : done
                        ? "bg-emerald/15 text-emerald"
                        : "bg-surface-card text-light-muted"
                  )}
                >
                  {done ? <CheckIcon className="h-4 w-4" /> : `0${item.num}`}
                </span>
                <div>
                  <p className="text-sm font-semibold text-light">{item.title}</p>
                  <p className="text-xs text-light-muted">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
        >
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-light">
                  Tell us about your company
                </h2>
                <p className="mt-1 text-sm text-light-muted">
                  Enter your business and primary contact information so we can
                  prepare your onboarding workspace.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ob-company"
                    className="block text-sm font-medium text-light"
                  >
                    Company / Organization Name *
                  </label>
                  <input
                    id="ob-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Dexta Africa"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ob-industry"
                    className="block text-sm font-medium text-light"
                  >
                    Industry / Sector
                  </label>
                  <select
                    id="ob-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  >
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ob-contact-name"
                    className="block text-sm font-medium text-light"
                  >
                    Primary Contact Name *
                  </label>
                  <input
                    id="ob-contact-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ob-contact-email"
                    className="block text-sm font-medium text-light"
                  >
                    Work Email Address *
                  </label>
                  <input
                    id="ob-contact-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ob-phone"
                    className="block text-sm font-medium text-light"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="ob-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ob-location"
                    className="block text-sm font-medium text-light"
                  >
                    City &amp; Country
                  </label>
                  <input
                    id="ob-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Lagos, Nigeria"
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ob-website"
                  className="block text-sm font-medium text-light"
                >
                  Current Website (if any)
                </label>
                <input
                  id="ob-website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourcompany.com"
                  className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-light">
                  Define your project scope
                </h2>
                <p className="mt-1 text-sm text-light-muted">
                  Select everything you want us to build, improve, or advise on.
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-sm font-medium text-light">
                  Services Needed *
                </p>
                <div className="flex flex-wrap gap-2">
                  {SCOPE_OPTIONS.map((opt) => {
                    const selected = projectScope.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleScope(opt)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                          selected
                            ? "border-signal bg-signal-soft text-signal"
                            : "border-line bg-canvas text-light-muted hover:border-line-strong hover:text-light"
                        )}
                      >
                        {selected && <CheckIcon className="h-3.5 w-3.5" />}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ob-timeline"
                    className="block text-sm font-medium text-light"
                  >
                    Target Timeline
                  </label>
                  <select
                    id="ob-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  >
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ob-budget"
                    className="block text-sm font-medium text-light"
                  >
                    Engagement Tier
                  </label>
                  <select
                    id="ob-budget"
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value)}
                    className="mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-light focus:border-signal focus:outline-none"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ob-goals"
                  className="block text-sm font-medium text-light"
                >
                  Key Goals &amp; Requirements
                </label>
                <textarea
                  id="ob-goals"
                  rows={4}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="Briefly describe what success looks like for your business..."
                  className="mt-1.5 block w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-light focus:border-signal focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-light">
                  Review &amp; complete registration
                </h2>
                <p className="mt-1 text-sm text-light-muted">
                  Confirm your details below before submitting your business
                  onboarding profile.
                </p>
              </div>

              <div className="grid gap-4 rounded-xl border border-line bg-canvas p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Company
                  </p>
                  <p className="mt-1 font-semibold text-light">{companyName}</p>
                  <p className="text-xs text-light-muted">{industry}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Primary Contact
                  </p>
                  <p className="mt-1 font-semibold text-light">{contactName}</p>
                  <p className="text-xs text-light-muted">{contactEmail}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Selected Scope
                  </p>
                  <p className="mt-1 text-light">{projectScope.join(" • ")}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Timeline
                  </p>
                  <p className="mt-1 text-light">{timeline}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Engagement Tier
                  </p>
                  <p className="mt-1 text-light">{budgetTier}</p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas p-4">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-signal"
                />
                <span className="text-xs leading-relaxed text-light-muted sm:text-sm">
                  Keep us subscribed to <strong className="text-light">0906 Technologies</strong>{" "}
                  client updates, digital growth tips, and service announcements.
                </span>
              </label>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                leftIcon={<ArrowLeftIcon className="h-4 w-4" />}
                onClick={() => {
                  setError(null);
                  setStep((prev) => (prev === 3 ? 2 : 1));
                }}
              >
                Back
              </Button>
            ) : (
              <Link
                href="/contact"
                className="font-mono text-xs text-light-muted hover:text-light"
              >
                Prefer a quick inquiry instead? &rarr;
              </Link>
            )}

            {step < 3 ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                onClick={handleNextStep}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                rightIcon={<CheckIcon className="h-4 w-4" />}
              >
                {submitting ? "Registering..." : "Complete Business Registration"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}
