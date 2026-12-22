"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  EmailCampaignRecord,
  PresignUploadResult,
  SubscriberRecord,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { validateStrictEmail } from "@/lib/validation";
import { adminApi } from "./portalApi";
import { ConfirmActionModal } from "./PortalModal";

type EmailLayoutStyle = "editorial" | "dual_image" | "announcement";

const LAYOUT_STYLES: {
  id: EmailLayoutStyle;
  label: string;
  desc: string;
}[] = [
  {
    id: "editorial",
    label: "Editorial Briefing",
    desc: "Hero banner, headline, narrative & key takeaways",
  },
  {
    id: "dual_image",
    label: "Dual-Image Showcase",
    desc: "Hero banner + secondary visual card with caption",
  },
  {
    id: "announcement",
    label: "Product & Service Update",
    desc: "Focused executive release with direct CTA",
  },
];

interface ImportedContact {
  name: string;
  email: string;
}

function parseContactsFromText(raw: string): {
  valid: ImportedContact[];
  invalidCount: number;
} {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const valid: ImportedContact[] = [];
  let invalidCount = 0;

  for (const line of lines) {
    // Skip CSV header rows
    if (/^(name|full[_\s]?name|email)\s*[,;\t]/i.test(line)) continue;

    // Support: "Name, email@domain.com", "Name <email@domain.com>", or "email@domain.com"
    const angleMatch = line.match(/^(.*?)<([^>]+)>$/);
    let name = "";
    let email = "";
    if (angleMatch) {
      name = angleMatch[1].replace(/["']/g, "").trim();
      email = angleMatch[2].trim().toLowerCase();
    } else {
      const parts = line
        .split(/[,;\t]+/)
        .map((p) => p.replace(/["']/g, "").trim())
        .filter(Boolean);
      const emailPart = parts.find((p) => p.includes("@")) ?? "";
      email = emailPart.toLowerCase();
      name = parts.find((p) => p !== emailPart) ?? "";
    }

    if (!email || validateStrictEmail(email) !== null) {
      invalidCount++;
      continue;
    }
    if (seen.has(email)) continue;
    seen.add(email);
    valid.push({ name: name || "Contact", email });
  }

  return { valid, invalidCount };
}

export function MarketingTab({ onError }: { onError: (msg: string) => void }) {
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);

  // Composer State (zero mock defaults)
  const [layoutStyle, setLayoutStyle] = useState<EmailLayoutStyle>("editorial");
  const [eyebrow, setEyebrow] = useState("");
  const [subject, setSubject] = useState("");
  const [segment, setSegment] = useState("all");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [secondaryImageUrl, setSecondaryImageUrl] = useState("");
  const [secondaryCaption, setSecondaryCaption] = useState("");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");

  // Media Upload & Preview State
  const [uploadingSlot, setUploadingSlot] = useState<
    "hero" | "secondary" | null
  >(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );

  // Bulk Recipients & CSV/Excel Importer
  const [manualName, setManualName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [bulkPaste, setBulkPaste] = useState("");
  const [customContacts, setCustomContacts] = useState<ImportedContact[]>([]);
  const [savingContacts, setSavingContacts] = useState(false);

  // Test Send & Dispatch Modals
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadWorkspace = async () => {
    const [campRes, subRes] = await Promise.all([
      adminApi<{ campaigns: EmailCampaignRecord[] }>("campaigns"),
      adminApi<{ subscribers: SubscriberRecord[] }>("subscribers?limit=100"),
    ]);
    setCampaigns(campRes.campaigns ?? []);
    setSubscribers(subRes.subscribers ?? []);
  };

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [campRes, subRes] = await Promise.all([
          adminApi<{ campaigns: EmailCampaignRecord[] }>("campaigns"),
          adminApi<{ subscribers: SubscriberRecord[] }>(
            "subscribers?limit=100"
          ),
        ]);
        if (active) {
          setCampaigns(campRes.campaigns ?? []);
          setSubscribers(subRes.subscribers ?? []);
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load email marketing workspace."
          );
        }
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [onError]);

  const parsedHighlights = highlightsText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const handleImageUpload = async (
    slot: "hero" | "secondary",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingSlot(slot);
    setNotice(null);
    try {
      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "image/jpeg",
          sizeBytes: file.size,
        }),
      });
      const presignJson = (await presignRes.json()) as {
        ok?: boolean;
        error?: string;
        presign?: PresignUploadResult;
      };
      if (!presignRes.ok || !presignJson.ok || !presignJson.presign) {
        throw new Error(
          presignJson.error ?? "Object storage upload is unavailable."
        );
      }

      const putRes = await fetch(presignJson.presign.upload_url, {
        method: "PUT",
        headers: { "Content-Type": file.type || "image/jpeg" },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error("Failed to upload image to object storage.");
      }

      const cleanUrl = presignJson.presign.upload_url.split("?")[0];
      if (slot === "hero") {
        setHeroImageUrl(cleanUrl);
      } else {
        setSecondaryImageUrl(cleanUrl);
        if (layoutStyle === "editorial") setLayoutStyle("dual_image");
      }
      setNotice(`Uploaded "${file.name}" to object storage.`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to upload image."
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleCsvFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const text = await file.text();
    const { valid, invalidCount } = parseContactsFromText(text);
    if (valid.length === 0) {
      onError(
        "No valid emails found in file. Export Excel sheets as .CSV (Name, Email columns)."
      );
      return;
    }

    setCustomContacts((prev) => {
      const merged = new Map(prev.map((c) => [c.email, c]));
      for (const c of valid) merged.set(c.email, c);
      return Array.from(merged.values());
    });
    setSegment("custom");
    setNotice(
      `Imported ${valid.length} valid contact(s) from ${file.name}${invalidCount > 0 ? ` (${invalidCount} invalid skipped)` : ""}.`
    );
  };

  const handleAddManualContact = () => {
    const emailErr = validateStrictEmail(manualEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    const cleanEmail = manualEmail.trim().toLowerCase();
    setCustomContacts((prev) => {
      if (prev.some((c) => c.email === cleanEmail)) return prev;
      return [
        ...prev,
        { name: manualName.trim() || "Contact", email: cleanEmail },
      ];
    });
    setManualName("");
    setManualEmail("");
    setSegment("custom");
  };

  const handleParseBulkPaste = () => {
    const { valid, invalidCount } = parseContactsFromText(bulkPaste);
    if (valid.length === 0) {
      onError("No valid email addresses found in pasted text.");
      return;
    }
    setCustomContacts((prev) => {
      const merged = new Map(prev.map((c) => [c.email, c]));
      for (const c of valid) merged.set(c.email, c);
      return Array.from(merged.values());
    });
    setBulkPaste("");
    setSegment("custom");
    setNotice(
      `Added ${valid.length} contact(s)${invalidCount > 0 ? ` (${invalidCount} invalid skipped)` : ""}.`
    );
  };

  const handleSaveContactsToSubscribers = async () => {
    if (customContacts.length === 0) return;
    setSavingContacts(true);
    setNotice(null);
    try {
      const res = await adminApi<{ imported: number; skipped: number }>(
        "subscribers/bulk",
        {
          method: "POST",
          body: JSON.stringify({
            emails: customContacts.map((c) => c.email),
            subscriber_type: "general",
          }),
        }
      );
      await loadWorkspace();
      setNotice(
        `Saved ${res.imported} contact(s) to permanent subscriber list.`
      );
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to save contacts."
      );
    } finally {
      setSavingContacts(false);
    }
  };

  const buildDraftPayload = () => ({
    subject: subject.trim(),
    audience_segment: segment,
    layout_style: layoutStyle,
    eyebrow: eyebrow.trim(),
    hero_image_url: heroImageUrl.trim(),
    secondary_image_url: secondaryImageUrl.trim(),
    secondary_caption: secondaryCaption.trim(),
    headline: headline.trim(),
    body: body.trim(),
    highlights: parsedHighlights,
    custom_recipients: customContacts.map((c) => c.email),
    cta_label: ctaLabel.trim(),
    cta_url: ctaUrl.trim(),
  });

  const handleSendTest = async () => {
    const emailErr = validateStrictEmail(testEmail);
    if (emailErr) {
      onError(emailErr);
      return;
    }
    setSendingTest(true);
    setNotice(null);
    try {
      await adminApi("campaigns/test", {
        method: "POST",
        body: JSON.stringify({
          to_email: testEmail.trim().toLowerCase(),
          draft: buildDraftPayload(),
        }),
      });
      setNotice(`Test preview sent to ${testEmail.trim().toLowerCase()}.`);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to send test preview."
      );
    } finally {
      setSendingTest(false);
    }
  };

  const handleConfirmSendCampaign = async () => {
    setNotice(null);
    setSending(true);
    try {
      const created = await adminApi<EmailCampaignRecord>("campaigns/send", {
        method: "POST",
        body: JSON.stringify(buildDraftPayload()),
      });
      setCampaigns((prev) => [created, ...prev]);
      setConfirmSendOpen(false);
      setNotice(
        `Campaign "${created.subject}" queued for ${created.recipient_count} recipient(s).`
      );
      setSubject("");
      setEyebrow("");
      setHeadline("");
      setBody("");
      setHighlightsText("");
      setHeroImageUrl("");
      setSecondaryImageUrl("");
      setSecondaryCaption("");
      setCtaLabel("");
      setCtaUrl("");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to send email campaign."
      );
    } finally {
      setSending(false);
    }
  };

  const targetCount = useMemo(() => {
    if (segment === "custom") return customContacts.length;
    const base =
      segment === "all"
        ? subscribers.length
        : subscribers.filter((s) => s.subscriber_type === segment).length;
    return base + customContacts.length;
  }, [segment, subscribers, customContacts.length]);

  return (
    <div className="space-y-6">
      {/* Layout Structure Selector */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <p className="font-mono text-[10px] font-semibold tracking-widest text-signal uppercase">
          Email Structure
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {LAYOUT_STYLES.map((style) => {
            const active = layoutStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setLayoutStyle(style.id)}
                className={cn(
                  "cursor-pointer rounded-xl border p-3.5 text-left transition-colors",
                  active
                    ? "border-signal bg-signal-soft/40"
                    : "border-line bg-canvas hover:border-line-strong"
                )}
              >
                <p
                  className={cn(
                    "text-xs font-semibold",
                    active ? "text-signal" : "text-light"
                  )}
                >
                  {style.label}
                </p>
                <p className="mt-1 text-[11px] text-light-muted">
                  {style.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald/40 bg-emerald/10 px-4 py-3 text-xs text-emerald">
          {notice}
        </div>
      )}

      {/* Bulk Contact Collector (CSV/Excel + Manual Entry) */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold tracking-widest text-signal uppercase">
              Bulk Audience Collector
            </p>
            <h3 className="mt-1 text-base font-semibold text-light">
              Import CSV / Excel Contacts or Enter Names &amp; Emails
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-full border border-line-strong bg-canvas px-4 py-2 font-mono text-xs font-semibold text-light transition-colors hover:border-signal hover:text-signal">
              <span>Upload CSV / Excel (.csv)</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt,text/csv"
                onChange={handleCsvFileUpload}
                className="sr-only"
              />
            </label>
            {customContacts.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={savingContacts}
                onClick={() => void handleSaveContactsToSubscribers()}
              >
                {savingContacts
                  ? "Saving..."
                  : `Save ${customContacts.length} to Subscribers`}
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Manual 1-by-1 & Bulk Paste */}
          <div className="space-y-3 lg:col-span-7">
            <div className="grid gap-2 sm:grid-cols-5">
              <input
                type="text"
                placeholder="Full Name"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="min-h-10 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light sm:col-span-2 focus:border-signal focus:outline-none"
              />
              <input
                type="email"
                placeholder="name@company.com"
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                className="min-h-10 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light sm:col-span-2 focus:border-signal focus:outline-none"
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleAddManualContact}
              >
                + Add
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <textarea
                rows={2}
                placeholder="Or paste multiple rows: Name, email@company.com (one per line)"
                value={bulkPaste}
                onChange={(e) => setBulkPaste(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-[11px] text-light focus:border-signal focus:outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!bulkPaste.trim()}
                onClick={handleParseBulkPaste}
              >
                Parse List
              </Button>
            </div>
          </div>

          {/* Imported List Summary */}
          <div className="rounded-xl border border-line bg-canvas p-3.5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-light-muted uppercase">
                Custom List ({customContacts.length})
              </span>
              {customContacts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomContacts([])}
                  className="cursor-pointer font-mono text-[10px] text-rose-400 hover:underline"
                >
                  Clear List
                </button>
              )}
            </div>
            {customContacts.length === 0 ? (
              <p className="mt-3 text-xs text-light-muted">
                No custom contacts added yet. Upload a CSV or enter contacts on
                the left for bulk campaigns.
              </p>
            ) : (
              <ul className="mt-2 max-h-24 space-y-1 overflow-y-auto text-xs">
                {customContacts.map((c) => (
                  <li
                    key={c.email}
                    className="flex items-center justify-between gap-2 rounded-md bg-surface px-2.5 py-1"
                  >
                    <span className="truncate text-light">
                      {c.name}{" "}
                      <span className="font-mono text-[10px] text-light-muted">
                        &lt;{c.email}&gt;
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomContacts((prev) =>
                          prev.filter((x) => x.email !== c.email)
                        )
                      }
                      className="cursor-pointer font-mono text-[10px] text-light-muted hover:text-rose-400"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Structured Multi-Image Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setConfirmSendOpen(true);
          }}
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:col-span-6"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                Email Subject *
              </label>
              <input
                type="text"
                required
                placeholder="Campaign subject line"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                Target Audience
              </label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              >
                <option value="all">
                  All Opted-In + Custom ({subscribers.length + customContacts.length})
                </option>
                <option value="custom">
                  Custom Imported List Only ({customContacts.length})
                </option>
                <option value="enterprise">Enterprise Clients</option>
                <option value="founder">Founders / Startups</option>
                <option value="investor">Investors</option>
                <option value="general">General Subscribers</option>
              </select>
            </div>
          </div>

          {/* Image #1: Hero Banner (MinIO / S3) */}
          <div className="rounded-xl border border-dashed border-line-strong bg-canvas/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-light">
                1. Hero Banner Image
              </p>
              <label className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-light hover:border-signal hover:text-signal">
                <span>
                  {uploadingSlot === "hero" ? "Uploading..." : "Upload Hero"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploadingSlot !== null}
                  onChange={(e) => void handleImageUpload("hero", e)}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="text"
              placeholder="Paste hero image URL or upload above"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              className="mt-2 block min-h-9 w-full rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-light focus:border-signal focus:outline-none"
            />
          </div>

          {/* Image #2: Secondary Feature Image + Caption */}
          <div className="rounded-xl border border-dashed border-line-strong bg-canvas/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-light">
                2. Secondary Feature Image (Optional)
              </p>
              <label className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-light hover:border-signal hover:text-signal">
                <span>
                  {uploadingSlot === "secondary"
                    ? "Uploading..."
                    : "Upload Image 2"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploadingSlot !== null}
                  onChange={(e) => void handleImageUpload("secondary", e)}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Secondary image URL"
                value={secondaryImageUrl}
                onChange={(e) => setSecondaryImageUrl(e.target.value)}
                className="block min-h-9 w-full rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-light focus:border-signal focus:outline-none"
              />
              <input
                type="text"
                placeholder="Image caption (optional)"
                value={secondaryCaption}
                onChange={(e) => setSecondaryCaption(e.target.value)}
                className="block min-h-9 w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                Eyebrow Tag
              </label>
              <input
                type="text"
                placeholder="e.g. Executive Update"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                Headline *
              </label>
              <input
                type="text"
                required
                placeholder="Primary email headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] text-light-muted uppercase">
              Body Copy *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write your newsletter message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] text-light-muted uppercase">
              Key Takeaways (1 per line, optional)
            </label>
            <textarea
              rows={2}
              placeholder="Bullet points highlighted in the email"
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                CTA Button Label
              </label>
              <input
                type="text"
                placeholder="e.g. Schedule a Briefing"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-light-muted uppercase">
                CTA URL
              </label>
              <input
                type="url"
                placeholder="https://0906tech.com/contact"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
              />
            </div>
          </div>

          {/* Test Send + Dispatch */}
          <div className="space-y-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="email"
                placeholder="Send test preview to email..."
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="min-h-9 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs text-light focus:border-signal focus:outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={sendingTest || !testEmail.trim()}
                onClick={() => void handleSendTest()}
              >
                {sendingTest ? "Sending..." : "Send Test"}
              </Button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={sending || targetCount === 0}
              className="w-full"
            >
              {sending
                ? "Dispatching..."
                : `Review & Dispatch to ${targetCount} Recipient(s)`}
            </Button>
          </div>
        </form>

        {/* Right: Live Branded HTML Email Preview + History */}
        <div className="space-y-6 lg:col-span-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-light">
                  Live HTML Email Preview
                </h3>
                <p className="text-[11px] text-light-muted">
                  Subject: {subject || "Untitled Campaign"}
                </p>
              </div>
              <div className="flex rounded-lg border border-line bg-canvas p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1",
                    previewDevice === "desktop"
                      ? "bg-surface text-light"
                      : "text-light-muted"
                  )}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={cn(
                    "cursor-pointer rounded-md px-2.5 py-1",
                    previewDevice === "mobile"
                      ? "bg-surface text-light"
                      : "text-light-muted"
                  )}
                >
                  Mobile
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#eef0f4] p-4">
              <div
                className={cn(
                  "mx-auto overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white text-[#0f172a] shadow-xs transition-all",
                  previewDevice === "mobile" ? "max-w-xs" : "w-full"
                )}
              >
                <div className="flex items-center justify-between bg-[#080a08] px-5 py-3.5 text-white">
                  <span className="font-mono text-[11px] font-bold tracking-widest">
                    0906 TECHNOLOGIES
                  </span>
                  <span className="font-mono text-[9px] tracking-wider text-[#94a3b8] uppercase">
                    Software &amp; IT
                  </span>
                </div>

                {heroImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={heroImageUrl}
                    alt="Hero banner preview"
                    className="h-44 w-full border-b border-[#e2e8f0] object-cover"
                  />
                )}

                <div className="p-6">
                  {eyebrow && (
                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#2563eb] uppercase">
                      {eyebrow}
                    </p>
                  )}
                  <h4 className="mt-2 text-lg font-bold text-[#0f172a]">
                    {headline || "Your Email Headline"}
                  </h4>
                  <p className="mt-3 text-xs leading-relaxed whitespace-pre-line text-[#334155]">
                    {body || "Write your email body copy on the left."}
                  </p>

                  {secondaryImageUrl && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#f8fafc]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={secondaryImageUrl}
                        alt={secondaryCaption || "Secondary visual"}
                        className="h-36 w-full object-cover"
                      />
                      {secondaryCaption && (
                        <p className="border-t border-[#e2e8f0] px-3 py-2 text-[11px] text-[#475569]">
                          {secondaryCaption}
                        </p>
                      )}
                    </div>
                  )}

                  {parsedHighlights.length > 0 && (
                    <div className="mt-4 rounded-r-xl border-l-3 border-[#2563eb] bg-[#f8fafc] p-3.5">
                      <p className="font-mono text-[9px] font-bold tracking-wider text-[#64748b] uppercase">
                        Key Takeaways
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#1e293b]">
                        {parsedHighlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {ctaLabel && ctaUrl && (
                    <div className="mt-5">
                      <span className="inline-block rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white">
                        {ctaLabel} &rarr;
                      </span>
                    </div>
                  )}
                </div>

                {/* Dark Branded Footer with Social Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0f172a] px-5 py-4 text-[10px] text-[#94a3b8]">
                  <div>
                    <strong className="text-white">0906 Technologies</strong>
                    <br />
                    Lagos State, Nigeria &bull; hello@0906tech.com
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[9px]">
                    <span className="rounded bg-[#1e293b] px-2 py-1 text-[#e2e8f0]">
                      WEB
                    </span>
                    <span className="rounded bg-[#1e293b] px-2 py-1 text-[#e2e8f0]">
                      IN
                    </span>
                    <span className="rounded bg-[#1e293b] px-2 py-1 text-[#e2e8f0]">
                      X
                    </span>
                    <span className="rounded bg-[#1e293b] px-2 py-1 text-[#e2e8f0]">
                      IG
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h3 className="text-sm font-semibold text-light">
              Dispatched Campaigns ({campaigns.length})
            </h3>
            <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto">
              {campaigns.length === 0 ? (
                <p className="py-6 text-center text-xs text-light-muted">
                  No email campaigns sent yet.
                </p>
              ) : (
                campaigns.map((camp) => (
                  <div
                    key={camp.id}
                    className="rounded-xl border border-line bg-canvas p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-light">
                        {camp.subject}
                      </p>
                      <span className="rounded-full bg-signal-soft px-2 py-0.5 font-mono text-[10px] text-signal uppercase">
                        {camp.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-light-muted">
                      Segment: {camp.audience_segment} • {camp.recipient_count}{" "}
                      recipient(s)
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <ConfirmActionModal
        open={confirmSendOpen}
        onClose={() => setConfirmSendOpen(false)}
        onConfirm={handleConfirmSendCampaign}
        loading={sending}
        title="Dispatch Email Campaign?"
        description={`This will queue "${subject || "Untitled"}" for delivery to ${targetCount} recipient(s).`}
        confirmLabel="Confirm & Send"
      />
    </div>
  );
}
