"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ClientFeedbackForm({ token }: { token: string }) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !company.trim() || quote.trim().length < 20) {
      setError(
        "Please enter your name, company, and a brief review (at least 20 characters)."
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name.trim(),
          email: "feedback@0906tech.com",
          organization: company.trim(),
          inquiry_type: "general",
          message: `[CLIENT TESTIMONIAL | Token: ${token} | Rating: ${rating}/5 | Industry: ${industry || "General"}]\n\n${quote.trim()}`,
        }),
      });
      if (!res.ok) {
        throw new Error("Could not submit feedback. Please try again.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-500/30 bg-surface p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          Feedback Received
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-light">
          Thank you for your review!
        </h1>
        <p className="mt-3 text-sm text-light-muted">
          Your testimonial has been sent directly to the 0906 Technologies team
          for review and publication on our website.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="mx-auto max-w-xl space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-signal">
          0906 Technologies &bull; Verified Client Feedback
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-light">
          Share your experience
        </h1>
        <p className="mt-1.5 text-sm text-light-muted">
          Your feedback helps future clients understand how we work. Nothing is
          published until reviewed and approved.
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-light">Your Name *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ada Okafor"
            className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-light">Company *</span>
          <input
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Dexta Africa"
            className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-medium text-light">Industry</span>
        <input
          type="text"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="e.g. Real Estate, Corporate Training, Media"
          className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light focus:border-signal focus:outline-none"
        />
      </label>

      <div>
        <span className="text-xs font-medium text-light">Overall Rating</span>
        <div className="mt-2 flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={
                star <= rating
                  ? "cursor-pointer rounded-lg border border-signal bg-signal-soft px-3 py-1.5 font-mono text-xs font-semibold text-signal"
                  : "cursor-pointer rounded-lg border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-light-muted"
              }
            >
              {star} ★
            </button>
          ))}
        </div>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-medium text-light">Your Review *</span>
        <textarea
          rows={4}
          required
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="How has working with 0906 Technologies helped your business?"
          className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
        />
      </label>

      <Button
        type="submit"
        variant="primary"
        size="sm"
        className="w-full"
        disabled={submitting}
      >
        {submitting ? "Submitting..." : "Submit Verified Feedback"}
      </Button>
    </form>
  );
}
