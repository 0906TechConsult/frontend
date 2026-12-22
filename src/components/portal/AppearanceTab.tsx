"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  applyThemePreference,
  getThemePreference,
  type ThemePreference,
} from "@/components/ui/ThemeToggle";
import type {
  AuthUser,
  CompanySetting,
  EmailBrandingSetting,
  SecurityPolicySetting,
  SiteSettingsMap,
} from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { validateStrictEmail } from "@/lib/validation";
import { adminApi } from "./portalApi";
import { TwoFactorSettingsCard } from "./TwoFactorSettingsCard";

type SettingsSection = "organization" | "security" | "appearance";

const APPEARANCE_OPTIONS: {
  id: ThemePreference;
  label: string;
  description: string;
  previewBg: string;
  previewSurface: string;
  previewAccent: string;
}[] = [
  {
    id: "light",
    label: "Light",
    description: "Crisp daylight workspace",
    previewBg: "bg-[#f8fafc]",
    previewSurface: "bg-white border-slate-200",
    previewAccent: "bg-[#2563eb]",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Midnight plum-slate",
    previewBg: "bg-[#0d0d14]",
    previewSurface: "bg-[#151521] border-white/10",
    previewAccent: "bg-[#3b82f6]",
  },
  {
    id: "system",
    label: "System",
    description: "Match device setting",
    previewBg: "bg-gradient-to-br from-[#f8fafc] via-[#94a3b8] to-[#0d0d14]",
    previewSurface: "bg-white/80 border-slate-400/40",
    previewAccent: "bg-[#2563eb]",
  },
];

const TIMEOUT_OPTIONS = [15, 30, 45, 60];
const RETENTION_OPTIONS = [90, 180, 365, 730];

export function AppearanceTab({
  user,
  onError,
  onSuccess,
}: {
  user?: AuthUser | null;
  onError?: (msg: string) => void;
  onSuccess?: (msg: string) => void;
}) {
  const [activeSection, setActiveSection] =
    useState<SettingsSection>("organization");
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    getThemePreference()
  );

  const [loading, setLoading] = useState(true);
  const [savingOrg, setSavingOrg] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);

  // Organization & Brand state
  const [companyName, setCompanyName] = useState("0906 Technologies");
  const [companyEmail, setCompanyEmail] = useState("hello@0906tech.com");
  const [companyTagline, setCompanyTagline] = useState(
    "Digital Engineering, Portals & Growth Systems"
  );
  const [companyLocations, setCompanyLocations] = useState(
    "Lagos State, Nigeria • Remote Worldwide"
  );
  const [legalEntityName, setLegalEntityName] = useState(
    "0906 Technologies Limited"
  );
  const [complianceNote, setComplianceNote] = useState(
    "This official communication was transmitted via 0906 Technologies Enterprise Systems. NDPR & GDPR compliant data processing."
  );

  // Security & Governance Policy state
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] = useState(15);
  const [auditRetentionDays, setAuditRetentionDays] = useState(365);
  const [strictVerification, setStrictVerification] = useState(true);
  const [enforceStaffInvites, setEnforceStaffInvites] = useState(true);

  const applySettingsPayload = useCallback((settings: SiteSettingsMap) => {
    const company = settings.company as CompanySetting | undefined;
    const branding = settings.email_branding as
      | EmailBrandingSetting
      | undefined;
    const security = settings.security_policy as
      | SecurityPolicySetting
      | undefined;

    if (company) {
      if (company.name) setCompanyName(company.name);
      if (company.email) setCompanyEmail(company.email);
      if (company.tagline) setCompanyTagline(company.tagline);
      if (Array.isArray(company.locations) && company.locations.length > 0) {
        setCompanyLocations(company.locations.join(" • "));
      }
    }
    if (branding) {
      if (branding.company_legal_name) {
        setLegalEntityName(branding.company_legal_name);
      }
      if (branding.compliance_note) {
        setComplianceNote(branding.compliance_note);
      }
    }
    if (security) {
      if (typeof security.idle_timeout_minutes === "number") {
        setIdleTimeoutMinutes(security.idle_timeout_minutes);
      }
      if (typeof security.audit_retention_days === "number") {
        setAuditRetentionDays(security.audit_retention_days);
      }
      if (typeof security.strict_contact_verification === "boolean") {
        setStrictVerification(security.strict_contact_verification);
      }
      if (typeof security.enforce_staff_invites === "boolean") {
        setEnforceStaffInvites(security.enforce_staff_invites);
      }
    }
  }, []);

  const reloadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi<{ settings: SiteSettingsMap }>(
        "site-settings"
      );
      applySettingsPayload(res.settings ?? {});
    } catch (err) {
      onError?.(
        err instanceof Error
          ? err.message
          : "Failed to load governance settings."
      );
    } finally {
      setLoading(false);
    }
  }, [applySettingsPayload, onError]);

  useEffect(() => {
    let active = true;
    adminApi<{ settings: SiteSettingsMap }>("site-settings")
      .then((res) => {
        if (!active) return;
        applySettingsPayload(res.settings ?? {});
      })
      .catch((err) => {
        if (!active) return;
        onError?.(
          err instanceof Error
            ? err.message
            : "Failed to load governance settings."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applySettingsPayload, onError]);

  const handleSaveOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateStrictEmail(companyEmail);
    if (emailErr) {
      onError?.(emailErr);
      return;
    }
    if (!companyName.trim() || !legalEntityName.trim()) {
      onError?.("Company name and legal entity name are required.");
      return;
    }

    setSavingOrg(true);
    try {
      const locations = companyLocations
        .split(/[•,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      await Promise.all([
        adminApi("site-settings/company", {
          method: "PUT",
          body: JSON.stringify({
            name: companyName.trim(),
            email: companyEmail.trim().toLowerCase(),
            tagline: companyTagline.trim(),
            locations,
          }),
        }),
        adminApi("site-settings/email_branding", {
          method: "PUT",
          body: JSON.stringify({
            company_name: companyName.trim(),
            company_legal_name: legalEntityName.trim(),
            support_email: companyEmail.trim().toLowerCase(),
            compliance_note: complianceNote.trim(),
          }),
        }),
      ]);

      onSuccess?.(
        "Organization & brand settings saved and recorded in the Audit Trail."
      );
    } catch (err) {
      onError?.(
        err instanceof Error
          ? err.message
          : "Failed to save organization settings."
      );
    } finally {
      setSavingOrg(false);
    }
  };

  const handleSaveSecurityPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSecurity(true);
    try {
      await adminApi("site-settings/security_policy", {
        method: "PUT",
        body: JSON.stringify({
          idle_timeout_minutes: idleTimeoutMinutes,
          audit_retention_days: auditRetentionDays,
          strict_contact_verification: strictVerification,
          enforce_staff_invites: enforceStaffInvites,
        }),
      });
      try {
        window.localStorage.setItem(
          "0906_idle_timeout_minutes",
          String(idleTimeoutMinutes)
        );
      } catch {
        // Ignore storage restrictions
      }
      onSuccess?.(
        "Security & session governance policy updated and audited."
      );
    } catch (err) {
      onError?.(
        err instanceof Error
          ? err.message
          : "Failed to update security policy."
      );
    } finally {
      setSavingSecurity(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-light">
            Workspace Settings &amp; Governance
          </h2>
          <p className="mt-1 text-xs text-light-muted">
            Configure organization identity, security &amp; session policies,
            and device appearance.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-canvas p-1">
          {(
            [
              { id: "organization", label: "Organization & Brand" },
              { id: "security", label: "Security & Policy" },
              { id: "appearance", label: "Appearance" },
            ] as const
          ).map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-signal text-white"
                    : "text-light-muted hover:text-light"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 1: Organization & Brand */}
      {activeSection === "organization" && (
        <form
          onSubmit={(e) => void handleSaveOrganization(e)}
          className="grid gap-6 lg:grid-cols-3"
        >
          <section className="space-y-5 rounded-2xl border border-line bg-surface p-6 lg:col-span-2">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="text-sm font-semibold text-light">
                  Corporate Identity &amp; Email Compliance
                </h3>
                <p className="mt-0.5 text-xs text-light-muted">
                  Persisted in PostgreSQL `site_settings` and reflected across
                  outbound emails &amp; public metadata.
                </p>
              </div>
              {loading && (
                <span className="font-mono text-[11px] text-light-muted">
                  Syncing...
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Brand Display Name
                </span>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Official Contact Email
                </span>
                <input
                  type="email"
                  value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Registered Legal Entity
                </span>
                <input
                  type="text"
                  value={legalEntityName}
                  onChange={(e) => setLegalEntityName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Corporate Tagline
                </span>
                <input
                  type="text"
                  value={companyTagline}
                  onChange={(e) => setCompanyTagline(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Operating Locations (comma or bullet separated)
                </span>
                <input
                  type="text"
                  value={companyLocations}
                  onChange={(e) => setCompanyLocations(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  NDPR / GDPR Email Compliance Footer
                </span>
                <textarea
                  rows={3}
                  value={complianceNote}
                  onChange={(e) => setComplianceNote(e.target.value)}
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void reloadSettings()}
                disabled={loading || savingOrg}
              >
                Reset Changes
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={loading || savingOrg}
              >
                {savingOrg ? "Saving..." : "Save Organization Settings"}
              </Button>
            </div>
          </section>

          <aside className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
              Live Brand Card
            </p>
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-sm font-semibold text-light">{companyName}</p>
              <p className="mt-1 text-xs text-light-muted">{companyTagline}</p>
              <div className="mt-3 space-y-1 border-t border-line pt-3 font-mono text-[11px] text-light-muted">
                <p>{legalEntityName}</p>
                <p className="text-signal">{companyEmail}</p>
                <p>{companyLocations}</p>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
              Changes made here automatically invalidate public edge caches and
              record an immutable Audit Trail entry.
            </div>
          </aside>
        </form>
      )}

      {/* Section 2: Security & Policy */}
      {activeSection === "security" && (
        <div className="space-y-6">
        <TwoFactorSettingsCard />
        <form
          onSubmit={(e) => void handleSaveSecurityPolicy(e)}
          className="grid gap-6 lg:grid-cols-3"
        >
          <section className="space-y-5 rounded-2xl border border-line bg-surface p-6 lg:col-span-2">
            <div className="border-b border-line pb-4">
              <h3 className="text-sm font-semibold text-light">
                Session &amp; Compliance Governance
              </h3>
              <p className="mt-0.5 text-xs text-light-muted">
                Enforce automatic idle timeouts, contact verification, and audit
                ledger retention across the workspace.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Idle Session Timeout
                </span>
                <select
                  value={idleTimeoutMinutes}
                  onChange={(e) =>
                    setIdleTimeoutMinutes(Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                >
                  {TIMEOUT_OPTIONS.map((mins) => (
                    <option key={mins} value={mins}>
                      {mins} minutes of inactivity
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                  Audit Retention Window
                </span>
                <select
                  value={auditRetentionDays}
                  onChange={(e) =>
                    setAuditRetentionDays(Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light focus:border-signal focus:outline-none"
                >
                  {RETENTION_OPTIONS.map((days) => (
                    <option key={days} value={days}>
                      {days} days (immutable)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line bg-canvas p-4">
                <div>
                  <p className="text-xs font-semibold text-light">
                    Strict Email &amp; Phone Verification
                  </p>
                  <p className="mt-0.5 text-xs text-light-muted">
                    Reject disposable domains, invalid TLDs, and malformed
                    phone numbers across client onboarding &amp; CRM intake.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={strictVerification}
                  onChange={(e) => setStrictVerification(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-signal"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line bg-canvas p-4">
                <div>
                  <p className="text-xs font-semibold text-light">
                    Require One-Time Invite Codes for Staff Sign-Up
                  </p>
                  <p className="mt-0.5 text-xs text-light-muted">
                    Restrict portal registration to verified invitees issued by
                    Admin or Super Admin.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={enforceStaffInvites}
                  onChange={(e) => setEnforceStaffInvites(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-signal"
                />
              </label>
            </div>

            <div className="flex justify-end border-t border-line pt-4">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={loading || savingSecurity}
              >
                {savingSecurity ? "Applying Policy..." : "Save Security Policy"}
              </Button>
            </div>
          </section>

          <aside className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
              Active Principal Session
            </p>
            {user ? (
              <div className="space-y-3 rounded-xl border border-line bg-canvas p-4">
                <div>
                  <p className="text-sm font-semibold text-light">
                    {user.full_name}
                  </p>
                  <p className="font-mono text-xs text-light-muted">
                    {user.email}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-signal/30 bg-signal-soft px-2.5 py-0.5 font-mono text-[10px] uppercase text-signal">
                    {user.role.replace("_", " ")}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400">
                    {user.is_active ? "Active" : "Pending"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
                Authenticated portal session active.
              </div>
            )}
            <div className="rounded-xl border border-line bg-canvas p-4 text-xs text-light-muted">
              Idle timeout warnings appear 60 seconds before automatic sign-out
              and clear active refresh tokens.
            </div>
          </aside>
        </form>
        </div>
      )}

      {/* Section 3: Appearance */}
      {activeSection === "appearance" && (
        <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="max-w-3xl">
            <h3 className="text-sm font-semibold text-light">
              Device Theme &amp; Workspace Surface
            </h3>
            <p className="mt-1 text-xs text-light-muted">
              Choose how the admin portal renders on this device. Preferences
              are saved locally and apply immediately.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {APPEARANCE_OPTIONS.map((option) => {
                const selected = themePref === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setThemePref(option.id);
                      applyThemePreference(option.id);
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all",
                      selected
                        ? "border-signal bg-signal-soft"
                        : "border-line bg-canvas hover:border-signal/60 hover:bg-hover-surface"
                    )}
                  >
                    {/* Mini UI Surface Preview */}
                    <div
                      className={cn(
                        "mb-3.5 h-20 w-full overflow-hidden rounded-xl border border-line/60 p-2.5",
                        option.previewBg
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-full flex-col justify-between rounded-lg border p-2",
                          option.previewSurface
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "h-2 w-2 rounded-full",
                              option.previewAccent
                            )}
                          />
                          <span className="h-1.5 w-10 rounded bg-slate-400/40" />
                        </div>
                        <div className="space-y-1">
                          <span className="block h-1.5 w-full rounded bg-slate-400/30" />
                          <span className="block h-1.5 w-2/3 rounded bg-slate-400/20" />
                        </div>
                      </div>
                    </div>

                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-light">
                        {option.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2.5 w-2.5 rounded-full border",
                          selected
                            ? "border-signal bg-signal"
                            : "border-line-strong bg-transparent"
                        )}
                      />
                    </div>
                    <span className="mt-1 text-xs text-light-muted">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
