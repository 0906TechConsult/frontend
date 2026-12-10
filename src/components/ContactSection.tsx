"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { COMPANY_PROFILE } from "@/data/company";
import { cn } from "@/lib/cn";

type FieldName = "name" | "email" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type CopiedKey = "email" | "phone" | "address" | null;

const SCOPE_OPTIONS = [
  "Company Website or Client Portal",
  "IT & Digital Strategy Advice",
  "Cloud Hosting & System Care",
  "Streamlining Daily Workflows",
] as const;

const TIMELINE_OPTIONS = [
  "As soon as possible",
  "Within 1–2 months",
  "3+ months / Exploring",
] as const;

const CHANNEL_OPTIONS = ["Email", "Phone Call", "WhatsApp"] as const;

const MESSAGE_STARTERS = [
  {
    label: "New company website",
    template:
      "We are looking to build a modern, trustworthy website for our business so customers can learn about what we do and contact us easily.",
  },
  {
    label: "Improve existing tools",
    template:
      "We currently use a few separate tools for our daily operations and would like help connecting or upgrading them so our team saves time.",
  },
  {
    label: "Not sure yet — need advice",
    template:
      "We have a business goal in mind and would like a straightforward conversation to understand our best technology options and budget.",
  },
] as const;

const WHAT_HAPPENS_NEXT = [
  {
    title: "Share Your Goal",
    detail: "Tell us what you want to achieve in plain language—no technical terms needed.",
  },
  {
    title: "Friendly Discovery Call",
    detail: "We review your message and reach out via your preferred channel within one business day.",
  },
  {
    title: "Clear Plan & Quote",
    detail: "You receive a simple roadmap with transparent timelines and pricing before any commitment.",
  },
] as const;

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [scope, setScope] = useState<string>(SCOPE_OPTIONS[0]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [preferredChannel, setPreferredChannel] = useState<string>(CHANNEL_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<CopiedKey>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(COMPANY_PROFILE.address)}`;

  const handleCopy = async (key: Exclude<CopiedKey, null>, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const validateField = (field: FieldName, value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === "name") {
      if (!trimmed) return "Please let us know your name so we can address you properly.";
      if (trimmed.length < 2) return "Please enter at least 2 characters.";
    }
    if (field === "email") {
      if (!trimmed) return "Please enter an email address where we can reach you.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "That doesn't look like a complete email (e.g. name@company.com).";
      }
    }
    if (field === "message") {
      if (!trimmed) return "Please share a quick note about how we can help.";
      if (trimmed.length < 15) {
        return "A couple more words will help us prepare for our conversation.";
      }
    }
    return undefined;
  };

  const handleBlur = (field: FieldName, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleInputClear = (field: FieldName, value: string) => {
    if (touched[field] || errors[field]) {
      const err = validateField(field, value);
      if (!err) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    }
  };

  const handleApplyStarter = (template: string) => {
    setMessage(template);
    setErrors((prev) => ({ ...prev, message: undefined }));
    messageRef.current?.focus();
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setSubmitError(null);
    setName("");
    setEmail("");
    setOrganization("");
    setMessage("");
    setTouched({});
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: FieldErrors = {
      name: validateField("name", name),
      email: validateField("email", email),
      message: validateField("message", message),
    };

    setErrors(nextErrors);
    setTouched({ name: true, email: true, message: true });

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.message) {
      messageRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          organization: organization.trim(),
          scope,
          timeline,
          preferredChannel,
          message: message.trim(),
          website,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setSubmitError(
          data.error ??
            `Unable to send right now. Please email ${COMPANY_PROFILE.email} directly.`
        );
        return;
      }

      setSubmittedRef(data.referenceId ?? "0906-LOGGED");
    } catch {
      setSubmitError(
        `Connection issue while sending. You can reach us directly at ${COMPANY_PROFILE.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section id="contact" surface="dark" bordered={false}>
      {/* Guided 3-Step Expectation Bar */}
      <Reveal>
        <div className="mb-12 grid gap-4 md:grid-cols-3">
          {WHAT_HAPPENS_NEXT.map((step) => (
            <div
              key={step.title}
              className="rounded-xl border border-line bg-surface p-5 transition-colors hover:border-signal/40"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-signal"
                />
                <h2 className="text-sm font-semibold text-light">
                  {step.title}
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-light-muted sm:text-sm">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Interactive Office & Direct Contact Cards */}
        <Reveal className="space-y-4 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Direct Channels
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
              Reach our team directly.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-light-muted">
              Prefer a quick call, email, or in-person visit? Use any of the
              channels below.
            </p>
          </div>

          {/* Office Location Card */}
          <SpotlightCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
                  Find Us (Lagos Office)
                </p>
                <p className="mt-1.5 text-sm leading-relaxed font-medium text-light">
                  {COMPANY_PROFILE.address}
                </p>
                <p className="mt-1 text-xs text-light-muted">
                  Monday – Friday • 9:00 AM – 5:00 PM WAT
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-3.5 py-1.5 font-mono text-xs font-medium text-light transition-colors hover:border-signal hover:text-signal"
              >
                <span>Open in Maps</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy("address", COMPANY_PROFILE.address)}
                className="inline-flex items-center rounded-full border border-line bg-surface-card px-3.5 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
              >
                {copiedKey === "address" ? "Address copied ✓" : "Copy address"}
              </button>
            </div>
          </SpotlightCard>

          {/* Email Card */}
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Email Us
                </p>
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="mt-1 block truncate font-mono text-sm font-semibold text-light underline-offset-4 hover:text-signal hover:underline"
                >
                  {COMPANY_PROFILE.email}
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("email", COMPANY_PROFILE.email)}
                className="shrink-0 rounded-full border border-line bg-surface-card px-3 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
              >
                {copiedKey === "email" ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </SpotlightCard>

          {/* Phone Card */}
          <SpotlightCard className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Call or Message
                </p>
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="mt-1 block font-mono text-sm font-semibold text-light underline-offset-4 hover:text-signal hover:underline"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("phone", COMPANY_PROFILE.phone)}
                className="shrink-0 rounded-full border border-line bg-surface-card px-3 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
              >
                {copiedKey === "phone" ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Right Column: User-Centric Guided Inquiry Form */}
        <Reveal delayMs={100} className="lg:col-span-7">
          {submittedRef ? (
            <div
              role="status"
              aria-live="polite"
              className="flex h-full flex-col justify-center rounded-2xl border border-emerald/40 bg-surface p-8 text-center shadow-lg sm:p-10"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/15 font-mono text-lg font-bold text-emerald">
                ✓
              </div>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-light">
                Thank you—your inquiry has been received.
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-light-muted">
                Reference <strong className="font-mono text-light">{submittedRef}</strong>.
                Our team will review your message and follow up via{" "}
                <strong className="text-light">{preferredChannel}</strong> within
                one business day.
              </p>
              <div className="mt-8 flex justify-center">
                <Button onClick={handleReset} variant="outline" size="md">
                  Send another inquiry
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="contact-form-heading"
              className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8"
            >
              <div className="border-b border-line pb-5">
                <h3
                  id="contact-form-heading"
                  className="text-xl font-semibold text-light"
                >
                  Tell us how we can help
                </h3>
                <p className="mt-1 text-sm text-light-muted">
                  Fill in what you know—if you&apos;re unsure about anything,
                  we&apos;ll figure it out together on a call.
                </p>
              </div>

              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field blank</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="mt-6 space-y-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-light"
                    >
                      Your name <span aria-hidden="true" className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      enterKeyHint="next"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        handleInputClear("name", e.target.value);
                      }}
                      onBlur={(e) => handleBlur("name", e.target.value)}
                      aria-invalid={errors.name ? "true" : undefined}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                      className="form-control mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder="e.g. Chidi Okonkwo"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="mt-1.5 text-xs text-rose-500">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-light"
                    >
                      Email address <span aria-hidden="true" className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        handleInputClear("email", e.target.value);
                      }}
                      onBlur={(e) => handleBlur("email", e.target.value)}
                      aria-invalid={errors.email ? "true" : undefined}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                      className="form-control mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder="you@company.com"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="mt-1.5 text-xs text-rose-500">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-org"
                    className="block text-sm font-medium text-light"
                  >
                    Company or organization (optional)
                  </label>
                  <input
                    id="contact-org"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                    enterKeyHint="next"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="mt-2 block min-h-12 w-full rounded-lg border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                    placeholder="Your company name"
                  />
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-light">
                    What are you looking to do?
                  </legend>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {SCOPE_OPTIONS.map((option) => (
                      <label
                        key={option}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-light transition-all duration-150 hover:border-line-strong has-checked:border-signal has-checked:bg-signal-soft"
                      >
                        <input
                          type="radio"
                          name="scope"
                          value={option}
                          checked={scope === option}
                          onChange={(e) => setScope(e.target.value)}
                          className="h-4 w-4 accent-signal"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-6 sm:grid-cols-2">
                  <fieldset>
                    <legend className="text-sm font-medium text-light">
                      Preferred way to reach you
                    </legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {CHANNEL_OPTIONS.map((ch) => (
                        <label
                          key={ch}
                          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-medium text-light transition-all has-checked:border-signal has-checked:bg-signal has-checked:text-white"
                        >
                          <input
                            type="radio"
                            name="preferredChannel"
                            value={ch}
                            checked={preferredChannel === ch}
                            onChange={(e) => setPreferredChannel(e.target.value)}
                            className="sr-only"
                          />
                          <span>{ch}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="text-sm font-medium text-light">
                      Ideal timeline
                    </legend>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {TIMELINE_OPTIONS.map((tl) => (
                        <label
                          key={tl}
                          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-medium text-light transition-all has-checked:border-signal has-checked:bg-signal has-checked:text-white"
                        >
                          <input
                            type="radio"
                            name="timeline"
                            value={tl}
                            checked={timeline === tl}
                            onChange={(e) => setTimeline(e.target.value)}
                            className="sr-only"
                          />
                          <span>{tl}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {/* Guided Quick-Start Helpers */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-light"
                    >
                      Your message <span aria-hidden="true" className="text-rose-500">*</span>
                    </label>
                    <span
                      className={cn(
                        "font-mono text-[11px]",
                        message.trim().length >= 15
                          ? "text-emerald"
                          : "text-light-muted"
                      )}
                    >
                      {message.trim().length >= 15
                        ? "Ready to send ✓"
                        : "Quick helpers below"}
                    </span>
                  </div>

                  {/* Clickable Starter Prompts for Non-Technical Users */}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {MESSAGE_STARTERS.map((starter) => (
                      <button
                        key={starter.label}
                        type="button"
                        onClick={() => handleApplyStarter(starter.template)}
                        className="rounded-full border border-line bg-surface-card px-3 py-1 text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
                      >
                        + {starter.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    minLength={15}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      handleInputClear("message", e.target.value);
                    }}
                    onBlur={(e) => handleBlur("message", e.target.value)}
                    aria-invalid={errors.message ? "true" : undefined}
                    aria-describedby={
                      errors.message
                        ? "contact-message-hint contact-message-error"
                        : "contact-message-hint"
                    }
                    className="form-control mt-3 block w-full rounded-lg border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                    placeholder="Tell us about your business and what you'd like to achieve..."
                  />
                  <p id="contact-message-hint" className="mt-1.5 text-xs text-light-muted">
                    Click a helper above to get started, or write in your own words.
                  </p>
                  {errors.message && (
                    <p id="contact-message-error" className="mt-1.5 text-xs text-rose-500">
                      {errors.message}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-rose-400/50 bg-rose-500/10 px-4 py-3 font-mono text-xs leading-relaxed text-rose-400"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting ? "Sending your message..." : "Send Message →"}
                  </Button>

                  <a
                    href={`mailto:${COMPANY_PROFILE.email}?subject=Business%20Inquiry%20-%200906%20Technologies`}
                    className="font-mono text-xs text-light-muted underline-offset-4 hover:text-light hover:underline"
                  >
                    Or open in email app
                  </a>
                </div>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
