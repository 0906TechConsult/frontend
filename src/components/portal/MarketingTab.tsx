"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { EmailCampaignRecord, SubscriberRecord } from "@/lib/api/types";
import { adminApi } from "./portalApi";

export function MarketingTab({ onError }: { onError: (msg: string) => void }) {
  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [subject, setSubject] = useState("");
  const [segment, setSegment] = useState("all");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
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
    void load();
    return () => {
      active = false;
    };
  }, [onError]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSending(true);
    try {
      const created = await adminApi<EmailCampaignRecord>("campaigns/send", {
        method: "POST",
        body: JSON.stringify({
          subject: subject.trim(),
          audience_segment: segment,
          headline: headline.trim(),
          body: body.trim(),
          cta_label: ctaLabel.trim(),
          cta_url: ctaUrl.trim(),
        }),
      });
      setCampaigns((prev) => [created, ...prev]);
      setNotice(
        `Campaign "${created.subject}" dispatched to ${created.recipient_count} recipient(s).`
      );
      setSubject("");
      setHeadline("");
      setBody("");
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

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSend}
        className="space-y-4 rounded-xl border border-line bg-surface p-6 lg:col-span-7"
      >
        <div>
          <h2 className="text-lg font-semibold text-light">
            Email Marketing Studio
          </h2>
          <p className="mt-1 text-xs text-light-muted">
            Compose and send branded updates to opted-in clients and subscribers
            ({subscribers.length} active subscribers).
          </p>
        </div>

        {notice && (
          <div className="rounded-lg border border-emerald/40 bg-emerald/10 px-3.5 py-2.5 text-xs text-emerald">
            {notice}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] text-light-muted uppercase">
              Email Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Q2 Digital Growth Briefing"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] text-light-muted uppercase">
              Audience Segment
            </label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            >
              <option value="all">
                All Opted-In Clients &amp; Subscribers
              </option>
              <option value="enterprise">
                Enterprise &amp; Onboarded Clients
              </option>
              <option value="founder">Founders</option>
              <option value="investor">Investors</option>
              <option value="general">General Updates</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] text-light-muted uppercase">
            Email Headline *
          </label>
          <input
            type="text"
            required
            placeholder="Headline shown inside the email"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] text-light-muted uppercase">
            Message Body *
          </label>
          <textarea
            rows={5}
            required
            placeholder="Write your announcement, client update, or service offer..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="CTA Button Label (optional)"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
          <input
            type="url"
            placeholder="CTA URL (https://...)"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
          />
        </div>

        <Button type="submit" variant="primary" size="md" disabled={sending}>
          {sending ? "Dispatching..." : "Send Email Campaign"}
        </Button>
      </form>

      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-line bg-surface p-5">
          <p className="font-mono text-[11px] tracking-wider text-signal uppercase">
            Live Email Preview
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-line bg-canvas">
            <div className="border-b border-line bg-surface-card px-4 py-2.5 font-mono text-[10px] font-bold tracking-widest text-light uppercase">
              0906 TECHNOLOGIES
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-light">
                {headline || "Your campaign headline appears here"}
              </h3>
              <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-light-muted">
                {body ||
                  "Write your message on the left to preview how clients will read it in their inbox."}
              </p>
              {ctaLabel && (
                <span className="mt-3 inline-block rounded-full bg-signal px-3.5 py-1.5 text-[11px] font-semibold text-white">
                  {ctaLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <h3 className="text-sm font-semibold text-light">
            Sent Campaigns ({campaigns.length})
          </h3>
          {campaigns.length === 0 ? (
            <p className="mt-2 text-xs text-light-muted">
              No campaigns sent yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {campaigns.map((c) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-line bg-canvas px-3 py-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-light">
                      {c.subject}
                    </span>
                    <span className="font-mono text-[10px] text-emerald uppercase">
                      {c.recipient_count} sent
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-light-muted">
                    Segment: {c.audience_segment} •{" "}
                    {new Date(c.sent_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
