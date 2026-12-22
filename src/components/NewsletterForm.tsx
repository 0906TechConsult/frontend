"use client";

import { useState } from "react";
import type { SubscriberType } from "@/lib/api/types";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [subscriberType, setSubscriberType] =
    useState<SubscriberType>("general");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          subscriber_type: subscriberType,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setFeedback("Subscribed. You will receive periodic updates.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Connection issue. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-2.5" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="you@company.com"
          className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-canvas px-3 text-xs text-light placeholder:text-light-muted/60 focus:border-signal focus:outline-none"
        />
        <label htmlFor="newsletter-type" className="sr-only">
          Subscriber profile
        </label>
        <div className="relative shrink-0">
          <select
            id="newsletter-type"
            value={subscriberType}
            onChange={(e) => setSubscriberType(e.target.value as SubscriberType)}
            className="h-9 appearance-none rounded-lg border border-line bg-canvas pl-3 pr-8 font-mono text-[11px] text-light focus:border-signal focus:outline-none"
          >
            <option value="general">General</option>
            <option value="enterprise">Enterprise</option>
            <option value="founder">Founder</option>
            <option value="investor">Investor</option>
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center rounded-lg bg-contrast-bg px-3.5 py-1.5 font-mono text-[11px] font-semibold text-contrast-text transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {status === "submitting" ? "Subscribing..." : "Subscribe →"}
        </button>
        {feedback && (
          <p
            role="status"
            className={
              status === "error"
                ? "text-[11px] text-rose-400"
                : "text-[11px] text-emerald"
            }
          >
            {feedback}
          </p>
        )}
      </div>
    </form>
  );
}
