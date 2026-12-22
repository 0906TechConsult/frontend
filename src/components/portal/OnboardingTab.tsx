"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type {
  ClientOnboardingRecord,
  OnboardingInviteRecord,
  OnboardingStatus,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";
import { ConfirmActionModal } from "./PortalModal";

const SCOPE_PILLS = [
  "Company Website & Portal",
  "Mobile Application",
  "E-Learning Platform",
  "Email Marketing & CRM",
  "IT Advisory",
  "Workflow Automation",
] as const;

export function OnboardingTab({
  onError,
  initialPanel = "create",
}: {
  onError: (msg: string) => void;
  initialPanel?: "create" | "invite";
}) {
  const [onboardings, setOnboardings] = useState<ClientOnboardingRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<ClientOnboardingRecord | null>(null);

  const [invites, setInvites] = useState<OnboardingInviteRecord[]>([]);
  const [inviteCompany, setInviteCompany] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteNotes, setInviteNotes] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const [panelMode, setPanelMode] = useState<"create" | "invite">(initialPanel);
  const [obCompany, setObCompany] = useState("");
  const [obIndustry, setObIndustry] = useState("Real Estate");
  const [obContactName, setObContactName] = useState("");
  const [obContactEmail, setObContactEmail] = useState("");
  const [obContactPhone, setObContactPhone] = useState("");
  const [obTargetDate, setObTargetDate] = useState("");
  const [obBudgetTier, setObBudgetTier] = useState("Growth Platform");
  const [obScope, setObScope] = useState<string[]>([
    "Company Website & Portal",
  ]);
  const [obGoals, setObGoals] = useState("");
  const [obMarketingOptIn, setObMarketingOptIn] = useState(true);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<ClientOnboardingRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteOnboarding = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi(`onboarding/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setOnboardings((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to delete client.");
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        const [obRes, invRes] = await Promise.all([
          adminApi<{ onboardings: ClientOnboardingRecord[] }>(
            `onboarding?${params.toString()}`
          ),
          adminApi<{ invites: OnboardingInviteRecord[] }>("onboarding/invites"),
        ]);
        if (active) {
          setOnboardings(obRes.onboardings ?? []);
          setInvites(invRes.invites ?? []);
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error
              ? err.message
              : "Failed to load onboarding records."
          );
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [statusFilter, onError]);

  const handleCreateOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setCreating(true);
    try {
      const created = await adminApi<ClientOnboardingRecord>("onboarding", {
        method: "POST",
        body: JSON.stringify({
          company_name: obCompany.trim(),
          industry: obIndustry,
          contact_name: obContactName.trim(),
          contact_email: obContactEmail.trim().toLowerCase(),
          contact_phone: obContactPhone.trim(),
          project_scope: obScope,
          goals: obGoals.trim(),
          timeline: obTargetDate ? `Target Date: ${obTargetDate}` : "",
          budget_tier: obBudgetTier,
          marketing_opt_in: obMarketingOptIn,
        }),
      });
      setOnboardings((prev) => [created, ...prev]);
      setSelected(created);
      setNotice(
        `Saved ${created.company_name} to onboarding registry${
          created.marketing_opt_in ? " & enrolled in Email Marketing." : "."
        }`
      );
      setObCompany("");
      setObContactName("");
      setObContactEmail("");
      setObContactPhone("");
      setObTargetDate("");
      setObGoals("");
    } catch (err) {
      onError(
        err instanceof Error
          ? err.message
          : "Failed to save client onboarding."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await adminApi<OnboardingInviteRecord>(
        "onboarding/invites",
        {
          method: "POST",
          body: JSON.stringify({
            company_name: inviteCompany.trim(),
            contact_email: inviteEmail.trim(),
            notes: inviteNotes.trim(),
          }),
        }
      );
      setInvites((prev) => [created, ...prev]);
      setInviteCompany("");
      setInviteEmail("");
      setInviteNotes("");
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to generate invite link."
      );
    }
  };

  const handleUpdateStatus = async (id: string, status: OnboardingStatus) => {
    try {
      const updated = await adminApi<ClientOnboardingRecord>(
        `onboarding/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      setOnboardings((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      if (selected?.id === id) setSelected(updated);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Onboarding status update failed."
      );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
          <h2 className="text-lg font-semibold text-light">
            {panelMode === "create"
              ? "Create Client Onboarding"
              : "Generate Invite Link"}
          </h2>
          <div className="inline-flex rounded-full border border-line bg-canvas p-0.5">
            <button
              type="button"
              onClick={() => setPanelMode("create")}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors",
                panelMode === "create"
                  ? "bg-signal text-white"
                  : "text-light-muted hover:text-light"
              )}
            >
              New Client
            </button>
            <button
              type="button"
              onClick={() => setPanelMode("invite")}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors",
                panelMode === "invite"
                  ? "bg-signal text-white"
                  : "text-light-muted hover:text-light"
              )}
            >
              Share Link
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-lg border border-emerald/40 bg-emerald/10 px-3.5 py-2.5 text-xs text-emerald">
            {notice}
          </div>
        )}

        {panelMode === "create" ? (
          <form onSubmit={handleCreateOnboarding} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Company Name *"
                value={obCompany}
                onChange={(e) => setObCompany(e.target.value)}
                className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
              <div className="relative">
                <select
                  aria-label="Industry"
                  value={obIndustry}
                  onChange={(e) => setObIndustry(e.target.value)}
                  className="block min-h-10 w-full appearance-none rounded-xl border border-line bg-canvas pl-3 pr-8 text-xs text-light focus:border-signal focus:outline-none"
                >
                  <option value="Real Estate">Real Estate</option>
                  <option value="Media & Ministry">Media &amp; Ministry</option>
                  <option value="Corporate Training">Corporate Training</option>
                  <option value="Financial Services">Financial Services</option>
                  <option value="Professional Services">Professional Services</option>
                  <option value="Other">Other</option>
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

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Contact Name *"
                value={obContactName}
                onChange={(e) => setObContactName(e.target.value)}
                className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
              <input
                type="email"
                required
                placeholder="Contact Email *"
                value={obContactEmail}
                onChange={(e) => setObContactEmail(e.target.value)}
                className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="tel"
                placeholder="Phone / WhatsApp"
                value={obContactPhone}
                onChange={(e) => setObContactPhone(e.target.value)}
                className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
              <input
                type="date"
                aria-label="Target kickoff or delivery date"
                value={obTargetDate}
                onChange={(e) => setObTargetDate(e.target.value)}
                className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
              />
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[10px] tracking-wider text-light-muted uppercase">
                Project Scope
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SCOPE_PILLS.map((scope) => {
                  const active = obScope.includes(scope);
                  return (
                    <button
                      key={scope}
                      type="button"
                      onClick={() =>
                        setObScope((prev) =>
                          prev.includes(scope)
                            ? prev.filter((s) => s !== scope)
                            : [...prev, scope]
                        )
                      }
                      className={cn(
                        "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                        active
                          ? "border-signal bg-signal-soft text-signal"
                          : "border-line bg-canvas text-light-muted hover:text-light"
                      )}
                    >
                      {scope}
                    </button>
                  );
                })}
              </div>
            </div>

            <select
              aria-label="Engagement Tier"
              value={obBudgetTier}
              onChange={(e) => setObBudgetTier(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            >
              <option value="Starter / Advisory">Starter / Advisory</option>
              <option value="Growth Platform">Growth Platform</option>
              <option value="Full Digital Transformation">
                Full Digital Transformation
              </option>
            </select>

            <textarea
              rows={3}
              placeholder="Project goals, deliverables, or onboarding notes..."
              value={obGoals}
              onChange={(e) => setObGoals(e.target.value)}
              className="block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />

            <label className="flex cursor-pointer items-center gap-2 text-xs text-light-muted">
              <input
                type="checkbox"
                checked={obMarketingOptIn}
                onChange={(e) => setObMarketingOptIn(e.target.checked)}
                className="h-3.5 w-3.5 accent-signal"
              />
              <span>
                Auto-enroll client in{" "}
                <strong className="text-light">Email Marketing</strong>
              </span>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={creating}
              className="w-full"
            >
              {creating ? "Saving Client..." : "Save Client Onboarding"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleCreateInvite} className="space-y-4">
            <p className="text-xs text-light-muted">
              Create a personalized registration link to share with a new
              client.
            </p>
            <input
              type="text"
              placeholder="Client Company Name (optional)"
              value={inviteCompany}
              onChange={(e) => setInviteCompany(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <input
              type="email"
              placeholder="Client Contact Email (optional)"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <input
              type="text"
              placeholder="Welcome Note (e.g. Q1 Web Platform Kickoff)"
              value={inviteNotes}
              onChange={(e) => setInviteNotes(e.target.value)}
              className="block min-h-10 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-light"
            />
            <Button type="submit" variant="primary" size="sm">
              Generate Shareable Link
            </Button>

            {invites.length > 0 && (
              <div className="space-y-2 border-t border-line pt-4">
                <p className="font-mono text-[11px] tracking-wider text-light-muted uppercase">
                  Recent Invite Links
                </p>
                {invites.slice(0, 4).map((inv) => {
                  const origin =
                    typeof window !== "undefined" ? window.location.origin : "";
                  const fullUrl = `${origin}/onboarding?invite=${inv.token}`;
                  const copied = copiedToken === inv.token;
                  return (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-light">
                          {inv.company_name || "General Client Invite"}
                        </p>
                        <p className="truncate font-mono text-[10px] text-light-muted">
                          /onboarding?invite={inv.token.slice(0, 14)}...
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(fullUrl);
                          setCopiedToken(inv.token);
                          setTimeout(() => setCopiedToken(null), 2000);
                        }}
                        className="shrink-0 cursor-pointer rounded-full border border-signal/40 bg-signal-soft px-3 py-1 font-mono text-[10px] font-semibold text-signal hover:bg-signal hover:text-white"
                      >
                        {copied ? "Copied!" : "Copy Link"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </form>
        )}
      </div>

      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
          <h2 className="text-lg font-semibold text-light">
            Registered Clients ({onboardings.length})
          </h2>
          <select
            aria-label="Filter onboardings by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {onboardings.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center text-sm text-light-muted">
            No client onboardings logged yet. Create one on the left or share{" "}
            <Link href="/onboarding" className="text-signal underline">
              /onboarding
            </Link>
            .
          </div>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {onboardings.map((ob) => (
              <button
                key={ob.id}
                type="button"
                onClick={() => setSelected(ob)}
                className={cn(
                  "flex w-full cursor-pointer items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-hover-surface",
                  selected?.id === ob.id && "bg-hover-surface"
                )}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-light">
                      {ob.company_name}
                    </span>
                    {ob.industry && (
                      <span className="rounded-full border border-line bg-canvas px-2 py-0.5 font-mono text-[10px] text-light-muted">
                        {ob.industry}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-light-muted">
                    {ob.contact_name} • {ob.contact_email}
                  </p>
                  {Array.isArray(ob.project_scope) &&
                    ob.project_scope.length > 0 && (
                      <p className="mt-1.5 truncate font-mono text-[11px] text-signal">
                        {ob.project_scope.join(" • ")}
                      </p>
                    )}
                </div>
                <span className="shrink-0 rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] font-semibold text-signal uppercase">
                  {ob.status}
                </span>
              </button>
            ))}
          </div>
        )}

        {selected && (
          <div className="rounded-xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-light">
                  {selected.company_name}
                </h3>
                <p className="text-xs text-light-muted">
                  {selected.contact_name} • {selected.contact_email}
                  {selected.contact_phone ? ` • ${selected.contact_phone}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Update onboarding status"
                  value={selected.status}
                  onChange={(e) =>
                    void handleUpdateStatus(
                      selected.id,
                      e.target.value as OnboardingStatus
                    )
                  }
                  className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-light"
                >
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="cursor-pointer rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 font-mono text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
            {selected.goals && (
              <p className="mt-4 rounded-lg border border-line bg-canvas p-3.5 text-xs leading-relaxed text-light">
                {selected.goals}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-light-muted">
              <span>Timeline: {selected.timeline || "—"}</span>
              <span>Tier: {selected.budget_tier || "—"}</span>
              <span>
                Marketing Opt-In: {selected.marketing_opt_in ? "Yes" : "No"}
              </span>
            </div>
          </div>
        )}
      </div>

      <ConfirmActionModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteOnboarding}
        loading={deleting}
        title={`Delete ${deleteTarget?.company_name ?? "client"}?`}
        description="This permanently removes the client onboarding record from the CRM database."
        confirmLabel="Delete Client"
        tone="danger"
      />
    </div>
  );
}
