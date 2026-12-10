"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { COMPANY_PROFILE } from "@/data/company";

type FieldName = "name" | "email" | "scope" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

const SCOPE_OPTIONS = [
  "Company Website or Customer Portal",
  "Digital Strategy & IT Consultancy",
  "Cloud Hosting & System Reliability",
  "Business Process Automation",
] as const;

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [scope, setScope] = useState<string>(SCOPE_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const validateField = (field: FieldName, value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === "name") {
      if (!trimmed) return "Please enter your full name.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
    }
    if (field === "email") {
      if (!trimmed) return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Please enter a valid email address (e.g. name@company.com).";
      }
    }
    if (field === "message") {
      if (!trimmed) return "Please share a brief overview of your project or inquiry.";
      if (trimmed.length < 15) {
        return "Please include at least 15 characters so we can understand your needs.";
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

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
        setStatusMessage({
          type: "error",
          text:
            data.error ??
            `Unable to submit right now. Please email ${COMPANY_PROFILE.email} directly.`,
        });
        return;
      }

      setStatusMessage({
        type: "success",
        text: `Inquiry logged (Ref: ${data.referenceId}). We will respond to ${email.trim()} shortly.`,
      });
      setName("");
      setEmail("");
      setOrganization("");
      setMessage("");
      setTouched({});
      setErrors({});
    } catch {
      setStatusMessage({
        type: "error",
        text: `Network error while sending. You can reach us directly at ${COMPANY_PROFILE.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section id="contact" surface="dark" bordered={false}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
            Initiate Engagement
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light sm:text-4xl">
            Start a project with 0906 Technologies.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-light-muted">
            Share your business goals, timeline, or IT consultancy needs. You
            will speak directly with our leadership team—never a sales script.
          </p>

          <dl className="mt-10 space-y-6 border-t border-line pt-8">
            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-light-muted">
                Direct Email
              </dt>
              <dd className="mt-1.5">
                <a
                  href={`mailto:${COMPANY_PROFILE.email}`}
                  className="font-mono text-sm font-semibold text-light underline underline-offset-4 hover:text-signal"
                >
                  {COMPANY_PROFILE.email}
                </a>
              </dd>
            </div>

            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-light-muted">
                Call us
              </dt>
              <dd className="mt-1.5">
                <a
                  href={COMPANY_PROFILE.phoneHref}
                  className="font-mono text-sm font-medium text-light underline-offset-4 hover:underline"
                >
                  {COMPANY_PROFILE.phone}
                </a>
              </dd>
            </div>

            <div>
              <dt className="font-mono text-xs uppercase tracking-wider text-light-muted">
                Find us
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-light/85">
                {COMPANY_PROFILE.address}
              </dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delayMs={100} className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="contact-form-heading"
            className="rounded-xl border border-line bg-surface p-6 shadow-sm sm:p-8"
          >
            <h3
              id="contact-form-heading"
              className="text-lg font-semibold text-light"
            >
              Tell us about your project
            </h3>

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
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-light"
                >
                  Full name <span aria-hidden="true" className="text-rose-500">*</span>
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
                  className="form-control mt-2 block min-h-12 w-full rounded-md border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                  placeholder="Your full name"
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
                  className="form-control mt-2 block min-h-12 w-full rounded-md border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                  placeholder="you@company.com"
                />
                {errors.email && (
                  <p id="contact-email-error" className="mt-1.5 text-xs text-rose-500">
                    {errors.email}
                  </p>
                )}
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
                  className="mt-2 block min-h-12 w-full rounded-md border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                  placeholder="Organization name"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-light">
                  Primary engagement focus
                </legend>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  {SCOPE_OPTIONS.map((option) => (
                    <label
                      key={option}
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-canvas px-3.5 py-2.5 text-sm text-light transition-colors has-checked:border-signal has-checked:bg-signal/15"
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

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-light"
                >
                  Project summary <span aria-hidden="true" className="text-rose-500">*</span>
                </label>
                <p id="contact-message-hint" className="mt-1 text-xs text-light-muted">
                  Briefly describe what you are building, your target timeline,
                  and any business goals.
                </p>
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
                  className="form-control mt-2 block w-full rounded-md border border-line-strong bg-canvas px-3.5 py-2.5 text-base text-light placeholder:text-light-muted/60"
                  placeholder="Tell us about your project or consultancy requirements..."
                />
                {errors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-rose-500">
                    {errors.message}
                  </p>
                )}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-md border px-4 py-3 font-mono text-xs leading-relaxed ${
                    statusMessage.type === "success"
                      ? "border-emerald/45 bg-emerald/10 text-emerald"
                      : "border-rose-400/50 bg-rose-500/10 text-rose-400"
                  }`}
                >
                  {statusMessage.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? "Sending brief..." : "Send Project Brief"}
                </Button>

                <a
                  href={`mailto:${COMPANY_PROFILE.email}?subject=Project%20Inquiry%20-%200906%20Technologies`}
                  className="font-mono text-xs text-light-muted underline-offset-4 hover:text-light hover:underline"
                >
                  Or open in email client
                </a>
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
