"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { COMPANY_PROFILE } from "@/data/company";
import type { InquiryType, PresignUploadResult } from "@/lib/api/types";
import { validateStrictEmail, validateStrictPhone } from "@/lib/validation";

type FieldName = "name" | "email" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

interface UploadedFileItem {
  attachmentId: string;
  filename: string;
  sizeBytes: number;
}

const INQUIRY_TYPE_OPTIONS: { value: InquiryType; label: string }[] = [
  { value: "enterprise_client", label: "Enterprise Project" },
  { value: "founder", label: "Founder / Startup" },
  { value: "investor", label: "Investor / Partner" },
  { value: "general", label: "General Inquiry" },
];

interface InquiryTrackConfig {
  heading: string;
  subheading: string;
  companyLabel: string;
  companyPlaceholder: string;
  roleLabel: string;
  rolePlaceholder: string;
  focusLabel: string;
  focusOptions: readonly string[];
  nextStepOptions: readonly string[];
  quickTopics: readonly string[];
  messageLabel: string;
  messagePlaceholder: string;
  showAttachments: boolean;
  attachmentLabel: string;
  submitLabel: string;
}

const INQUIRY_TRACK_CONFIG: Record<InquiryType, InquiryTrackConfig> = {
  enterprise_client: {
    heading: "Start an Enterprise Project",
    subheading:
      "Scope a website, client portal, standalone mobile app, or workflow system for your organization.",
    companyLabel: "Company / Organization",
    companyPlaceholder: "Your company or institution name",
    roleLabel: "Role / Department (optional)",
    rolePlaceholder: "e.g. MD, Head of Ops, IT Director",
    focusLabel: "Primary Solution Area",
    focusOptions: [
      "Websites & Web Apps",
      "Client & E-Learning Portals",
      "Standalone Mobile App (iOS & Android)",
      "Workflow & Systems Automation",
      "Digital Marketing & Visibility",
      "IT Advisory & Cloud Care",
    ],
    nextStepOptions: [
      "Schedule Executive Discovery Call",
      "Request Tailored Proposal & Timeline",
      "System Audit & IT Advisory",
      "Ongoing Support / Retainer",
    ],
    quickTopics: [
      "We need a modern company website or client portal",
      "We want to build a standalone mobile app",
      "We need to automate internal workflows & reporting",
    ],
    messageLabel: "Project goals & scope",
    messagePlaceholder:
      "Share what your organization wants to achieve, target users, or ideal launch timeline...",
    showAttachments: true,
    attachmentLabel: "Attach RFP, brief, or specification (optional)",
    submitLabel: "Submit Enterprise Request",
  },
  founder: {
    heading: "Build with 0906 for Your Startup",
    subheading:
      "Launch an MVP, standalone mobile app, or scalable web platform with senior product engineering.",
    companyLabel: "Startup / Venture Name",
    companyPlaceholder: "e.g. Acme Labs (or Stealth)",
    roleLabel: "Your Role (optional)",
    rolePlaceholder: "e.g. Founder, Co-Founder, Product Lead",
    focusLabel: "What are you launching?",
    focusOptions: [
      "MVP Web Application",
      "Standalone Mobile App (iOS & Android)",
      "Customer Portal / Marketplace",
      "Product Redesign & Scale",
    ],
    nextStepOptions: [
      "Book a Product Discovery Call",
      "Scope MVP & Launch Roadmap",
      "Technical Co-Build Partnership",
    ],
    quickTopics: [
      "We are launching a new digital product / MVP",
      "We need a standalone iOS & Android mobile app",
      "We need senior engineering to ship faster",
    ],
    messageLabel: "Tell us about your product",
    messagePlaceholder:
      "Describe what you're building, your current stage, and when you'd like to launch...",
    showAttachments: true,
    attachmentLabel: "Attach pitch deck or product brief (optional)",
    submitLabel: "Start Founder Conversation",
  },
  investor: {
    heading: "Investor & Strategic Partner Desk",
    subheading:
      "Connect with our leadership regarding institutional collaborations, delivery partnerships, or growth.",
    companyLabel: "Firm / Organization",
    companyPlaceholder: "Investment firm, institution, or partner name",
    roleLabel: "Title / Position (optional)",
    rolePlaceholder: "e.g. Managing Partner, Program Director",
    focusLabel: "Partnership Focus",
    focusOptions: [
      "Strategic Delivery Partnership",
      "Institutional / Enterprise Collaboration",
      "Investment & Growth Inquiry",
      "Joint Venture / Advisory",
    ],
    nextStepOptions: [
      "Schedule Leadership Introduction",
      "Request Company Profile & Credentials",
      "Discuss Partnership Structure",
    ],
    quickTopics: [
      "We'd like to explore a strategic delivery partnership",
      "We'd like to discuss an institutional collaboration",
      "We want to connect with 0906 Technologies leadership",
    ],
    messageLabel: "Partnership context",
    messagePlaceholder:
      "Share context on your organization and how you'd like to collaborate with 0906 Technologies...",
    showAttachments: true,
    attachmentLabel: "Attach partnership brief or deck (optional)",
    submitLabel: "Send Partner Inquiry",
  },
  general: {
    heading: "Send Us a Quick Message",
    subheading:
      "Have a general question, team training request, or need quick IT guidance? We'll reply promptly.",
    companyLabel: "Organization (optional)",
    companyPlaceholder: "Company or organization name",
    roleLabel: "Role (optional)",
    rolePlaceholder: "e.g. Team Lead, Coordinator",
    focusLabel: "Inquiry Topic",
    focusOptions: [
      "General Question",
      "Corporate Team Training",
      "Website or Email Support",
      "Media / Press",
    ],
    nextStepOptions: [
      "Reply via Email",
      "Quick Phone / WhatsApp Call",
      "Schedule a 15-min Intro",
    ],
    quickTopics: [
      "I'd like to ask a question first",
      "We want 0906 Technologies to train our team",
      "We need help with an existing website or system",
    ],
    messageLabel: "How can we help?",
    messagePlaceholder:
      "Describe your inquiry, training objective, or technical support request...",
    showAttachments: false,
    attachmentLabel: "Attach file (optional)",
    submitLabel: "Send Message",
  },
  training: {
    heading: "Request Corporate & Team Training",
    subheading:
      "Equip your staff with practical digital, product, and workflow training tailored to your organization.",
    companyLabel: "Organization / Institution",
    companyPlaceholder: "Company, church, or training institution name",
    roleLabel: "Your Role (optional)",
    rolePlaceholder: "e.g. HR Lead, Operations Manager, Director",
    focusLabel: "Training Focus",
    focusOptions: [
      "Digital Tools & Team Productivity",
      "Modern Web & Product Engineering",
      "AI & Workflow Automation for Teams",
      "Custom Curriculum / Workshop",
    ],
    nextStepOptions: [
      "Schedule Training Discovery Call",
      "Request Custom Training Syllabus",
      "Book In-Person or Virtual Workshop",
    ],
    quickTopics: [
      "We want 0906 Technologies to train our staff",
      "We need a custom digital skills workshop",
      "We'd like a training schedule and syllabus",
    ],
    messageLabel: "Team size & training goals",
    messagePlaceholder:
      "Tell us about your team size, preferred format (on-site or virtual), and what skills you want to build...",
    showAttachments: true,
    attachmentLabel: "Attach training brief or outline (optional)",
    submitLabel: "Request Team Training",
  },
};

export function ContactSection() {
  const searchParams = useSearchParams();
  const initialScope = searchParams.get("scope")?.trim() ?? "";

  const [inquiryType, setInquiryType] =
    useState<InquiryType>("enterprise_client");
  const trackConfig = INQUIRY_TRACK_CONFIG[inquiryType];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [focusArea, setFocusArea] = useState("");
  const [budgetTier, setBudgetTier] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(() =>
    initialScope ? `Interested in: ${initialScope}.\n\n` : ""
  );
  const [website, setWebsite] = useState("");
  const [attachments, setAttachments] = useState<UploadedFileItem[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"email" | "phone" | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const handleCopy = async (key: "email" | "phone", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const validateField = (field: FieldName, value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === "name") {
      if (!trimmed) return "Please enter your name.";
      if (trimmed.length < 2) return "Please enter at least 2 characters.";
    }
    if (field === "email") {
      return validateStrictEmail(value) ?? undefined;
    }
    if (field === "message") {
      if (!trimmed) return "Please write a short message about how we can help.";
      if (trimmed.length < 15) {
        return "Please share a little more detail (at least a short sentence).";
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

  const handleApplyTopic = (topic: string) => {
    setMessage(`${topic}. `);
    setErrors((prev) => ({ ...prev, message: undefined }));
    messageRef.current?.focus();
  };

  const handleSelectInquiryType = (nextType: InquiryType) => {
    if (nextType === inquiryType) return;
    setInquiryType(nextType);
    setCompany("");
    setRoleTitle("");
    setFocusArea("");
    setBudgetTier("");
    setMessage("");
    setAttachments([]);
    setUploadError(null);
    const phoneErr = validateStrictPhone(phone, false);
    if (phoneErr) {
      setSubmitError(phoneErr);
      return;
    }
    setErrors({});
    setTouched({});
    idempotencyKeyRef.current = null;
  };

  const handleReset = () => {
    setSubmittedRef(null);
    const phoneErr = validateStrictPhone(phone, false);
    if (phoneErr) {
      setSubmitError(phoneErr);
      return;
    }
    setInquiryType("enterprise_client");
    setName("");
    setEmail("");
    setCompany("");
    setRoleTitle("");
    setFocusArea("");
    setBudgetTier("");
    setPhone("");
    setMessage("");
    setAttachments([]);
    setUploadError(null);
    idempotencyKeyRef.current = null;
    setTouched({});
    setErrors({});
    if (typeof window !== "undefined" && window.location.search) {
      window.history.replaceState(null, "", "/contact");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadingFile(true);
    try {
      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          content_type: file.type || "application/octet-stream",
          size_bytes: file.size,
        }),
      });

      const presignData = (await presignRes.json()) as Partial<PresignUploadResult> & {
        ok?: boolean;
        error?: string;
      };

      if (
        !presignRes.ok ||
        !presignData.ok ||
        !presignData.upload_url ||
        !presignData.attachment_id
      ) {
        setUploadError(
          presignData.error ?? "Unable to prepare attachment upload."
        );
        return;
      }

      const putRes = await fetch(presignData.upload_url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      });

      if (!putRes.ok) {
        setUploadError("File upload to storage failed. Please try again.");
        return;
      }

      setAttachments((prev) => [
        ...prev,
        {
          attachmentId: presignData.attachment_id!,
          filename: file.name,
          sizeBytes: file.size,
        },
      ]);
    } catch {
      setUploadError("Network error while uploading attachment.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const phoneErr = validateStrictPhone(phone, false);
    if (phoneErr) {
      setSubmitError(phoneErr);
      return;
    }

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
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `0906-${Date.now()}`;
      }

      const composedMessage = focusArea
        ? `[${trackConfig.focusLabel}: ${focusArea}]\n\n${message.trim()}`
        : message.trim();

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          inquiryType,
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          roleTitle: roleTitle.trim(),
          budgetTier: budgetTier.trim(),
          phone: phone.trim(),
          message: composedMessage,
          attachmentIds: attachments.map((a) => a.attachmentId),
          idempotencyKey: idempotencyKeyRef.current,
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
      setName("");
      setEmail("");
      setCompany("");
      setRoleTitle("");
      setFocusArea("");
      setBudgetTier("");
      setPhone("");
      setMessage("");
      setAttachments([]);
      setUploadError(null);
      idempotencyKeyRef.current = null;
      setTouched({});
      setErrors({});
    } catch {
      setSubmitError(
        `Connection issue while sending. You can email us directly at ${COMPANY_PROFILE.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section id="contact" surface="dark" bordered={false}>
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Clean, Calm Direct Contact Panel */}
        <Reveal className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="border-b border-line p-6 sm:p-7">
              <p className="font-mono text-xs uppercase tracking-widest text-signal">
                Get in Touch
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-light">
                We&apos;re easy to reach.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-light-muted">
                Based in Lagos, Nigeria and working remotely with businesses
                everywhere. Reach out by email, phone, or the simple form here.
              </p>
            </div>

            <div className="divide-y divide-line">
              {/* Email */}
              <div className="flex items-center justify-between gap-4 p-5 sm:px-7">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-card text-signal">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-4 w-4"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-light-muted">Email</p>
                    <a
                      href={`mailto:${COMPANY_PROFILE.email}`}
                      className="mt-0.5 block truncate font-mono text-sm font-semibold text-light hover:text-signal"
                    >
                      {COMPANY_PROFILE.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("email", COMPANY_PROFILE.email)}
                  className="shrink-0 rounded-lg border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
                >
                  {copied === "email" ? "Copied ✓" : "Copy"}
                </button>
              </div>

              {/* Phone */}
              <div className="flex items-center justify-between gap-4 p-5 sm:px-7">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-card text-signal">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-4 w-4"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-light-muted">Phone / WhatsApp</p>
                    <a
                      href={COMPANY_PROFILE.phoneHref}
                      className="mt-0.5 block font-mono text-sm font-semibold text-light hover:text-signal"
                    >
                      {COMPANY_PROFILE.phone}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("phone", COMPANY_PROFILE.phone)}
                  className="shrink-0 rounded-lg border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
                >
                  {copied === "phone" ? "Copied ✓" : "Copy"}
                </button>
              </div>

              {/* Location & Hours */}
              <div className="flex items-center gap-3.5 p-5 sm:px-7">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-card text-emerald">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" />
                  </svg>
                </span>
                <div>
                  <p className="text-xs text-light-muted">Availability</p>
                  <p className="mt-0.5 text-sm font-medium text-light">
                    {COMPANY_PROFILE.cityRegion} • Remote Worldwide
                  </p>
                  <p className="text-xs text-light-muted">
                    Mon – Fri, 9:00 AM – 5:00 PM WAT
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Right Column: Simple, Effortless 4-Field Contact Form */}
        <Reveal delayMs={100} className="lg:col-span-7">
          {submittedRef ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col justify-center rounded-2xl border border-emerald/40 bg-surface p-8 text-center shadow-xs sm:p-12"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/15 font-mono text-lg font-bold text-emerald">
                ✓
              </div>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-light">
                Message sent—thank you!
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-light-muted">
                We&apos;ve received your note (Reference{" "}
                <strong className="font-mono text-light">{submittedRef}</strong>
                ) and will reply within one business day.
              </p>
              <div className="mt-8 flex justify-center">
                <Button onClick={handleReset} variant="outline" size="md">
                  Send another message
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              noValidate
              aria-labelledby="contact-form-heading"
              className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
                <div>
                  <h3
                    id="contact-form-heading"
                    className="text-xl font-semibold text-light"
                  >
                    {trackConfig.heading}
                  </h3>
                  <p className="mt-1 text-sm text-light-muted">
                    {trackConfig.subheading}
                  </p>
                </div>
                {(name ||
                  email ||
                  company ||
                  roleTitle ||
                  focusArea ||
                  phone ||
                  budgetTier ||
                  message ||
                  attachments.length > 0) && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="shrink-0 cursor-pointer rounded-full border border-line bg-canvas px-3 py-1.5 font-mono text-[11px] font-medium text-light-muted transition-colors hover:border-signal hover:text-light"
                  >
                    Clear form
                  </button>
                )}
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

              <div className="mt-6 space-y-5">
                {/* Inquiry Type Selector */}
                <div>
                  <span className="block text-sm font-medium text-light">
                    Inquiry type
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Inquiry type"
                    className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {INQUIRY_TYPE_OPTIONS.map((opt) => {
                      const active = inquiryType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSelectInquiryType(opt.value)}
                          className={
                            active
                              ? "cursor-pointer rounded-xl border border-signal bg-signal-soft px-3 py-2 font-mono text-[11px] font-semibold text-signal transition-colors"
                              : "cursor-pointer rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-[11px] text-light-muted transition-colors hover:border-line-strong hover:text-light"
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-light"
                    >
                      Your name{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="off"
                      enterKeyHint="next"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        handleInputClear("name", e.target.value);
                      }}
                      onBlur={(e) => handleBlur("name", e.target.value)}
                      aria-invalid={errors.name ? "true" : undefined}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      className="form-control mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder="Full name"
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 text-xs text-rose-500"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-light"
                    >
                      Email address{" "}
                      <span aria-hidden="true" className="text-rose-500">
                        *
                      </span>
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="off"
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
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      className="form-control mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder="you@company.com"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 text-xs text-rose-500"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-sm font-medium text-light"
                    >
                      {trackConfig.companyLabel}
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      autoComplete="off"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder={trackConfig.companyPlaceholder}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-role"
                      className="block text-sm font-medium text-light"
                    >
                      {trackConfig.roleLabel}
                    </label>
                    <input
                      id="contact-role"
                      name="roleTitle"
                      type="text"
                      autoComplete="off"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      className="mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder={trackConfig.rolePlaceholder}
                    />
                  </div>
                </div>

                {/* Tailored Solution / Focus Area per Inquiry Track */}
                <div>
                  <label
                    htmlFor="contact-focus"
                    className="block text-sm font-medium text-light"
                  >
                    {trackConfig.focusLabel} (optional)
                  </label>
                  <select
                    id="contact-focus"
                    name="focusArea"
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                    className="mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light"
                  >
                    <option value="">Select an option (optional)</option>
                    {trackConfig.focusOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-medium text-light"
                    >
                      Phone / WhatsApp (optional)
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      autoComplete="off"
                      enterKeyHint="next"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light placeholder:text-light-muted/60"
                      placeholder="If you'd prefer a quick call or WhatsApp"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-sm font-medium text-light"
                    >
                      Preferred next step (optional)
                    </label>
                    <select
                      id="contact-budget"
                      name="budgetTier"
                      value={budgetTier}
                      onChange={(e) => setBudgetTier(e.target.value)}
                      className="mt-2 block min-h-12 w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-base text-light"
                    >
                      <option value="">Select an option (optional)</option>
                      {trackConfig.nextStepOptions.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-light"
                  >
                    {trackConfig.messageLabel}{" "}
                    <span aria-hidden="true" className="text-rose-500">
                      *
                    </span>
                  </label>

                  {/* Simple 1-click topic starters tailored to selected track */}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {trackConfig.quickTopics.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => handleApplyTopic(topic)}
                        className="cursor-pointer rounded-full border border-line bg-surface-card px-3 py-1 text-xs text-light-muted transition-colors hover:border-signal hover:text-light"
                      >
                        + {topic}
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
                    className="form-control mt-3 block w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-base text-light placeholder:text-light-muted/60"
                    placeholder={trackConfig.messagePlaceholder}
                  />
                  <p
                    id="contact-message-hint"
                    className="mt-1.5 text-xs text-light-muted"
                  >
                    Share your goals, timeline, or any questions you have for
                    our team.
                  </p>
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs text-rose-500"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Optional Pitch Deck / RFP Upload (shown for project & partner tracks) */}
                {trackConfig.showAttachments && (
                  <div className="rounded-xl border border-dashed border-line-strong bg-canvas/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-light">
                          {trackConfig.attachmentLabel}
                        </p>
                        <p className="text-xs text-light-muted">
                          Direct encrypted upload to 0906 object storage (PDF,
                          DOCX, PNG/JPG).
                        </p>
                      </div>
                      <label className="cursor-pointer rounded-lg border border-line bg-surface px-3.5 py-2 font-mono text-xs font-semibold text-light transition-colors hover:border-signal hover:text-signal">
                        <span>{uploadingFile ? "Uploading..." : "Choose File"}</span>
                        <input
                          type="file"
                          disabled={uploadingFile}
                          onChange={handleFileChange}
                          className="sr-only"
                          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                        />
                      </label>
                    </div>

                    {uploadError && (
                      <p className="mt-2 text-xs text-rose-400">{uploadError}</p>
                    )}

                    {attachments.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {attachments.map((att) => (
                          <li
                            key={att.attachmentId}
                            className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-1.5 text-xs"
                          >
                            <span className="truncate font-mono text-light">
                              ✓ {att.filename} (
                              {Math.max(1, Math.round(att.sizeBytes / 1024))} KB)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setAttachments((prev) =>
                                  prev.filter(
                                    (item) =>
                                      item.attachmentId !== att.attachmentId
                                  )
                                )
                              }
                              className="ml-3 font-mono text-[11px] text-light-muted hover:text-rose-400"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {submitError && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-xs text-rose-400"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting ? "Sending..." : `${trackConfig.submitLabel} →`}
                  </Button>

                  <span className="text-xs text-light-muted">
                    Typical response: within 1 business day
                  </span>
                </div>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
