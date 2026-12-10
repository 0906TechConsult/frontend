"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { COMPANY_PROFILE } from "@/data/company";

const REGISTRY_RECORDS = [
  { label: "Registered Business Name", value: COMPANY_PROFILE.name },
  { label: "Business Number (BN)", value: COMPANY_PROFILE.bnNumber },
  { label: "Registration Status", value: COMPANY_PROFILE.status, highlight: true },
  { label: "Date of Registration", value: COMPANY_PROFILE.registrationDate },
  { label: "Business Structure", value: COMPANY_PROFILE.businessType },
  { label: "Principal Activity", value: COMPANY_PROFILE.principalActivity },
  { label: "Principal Place of Business", value: COMPANY_PROFILE.address },
  { label: "Proprietor", value: COMPANY_PROFILE.proprietor },
  { label: "Issuing Authority", value: COMPANY_PROFILE.registrar },
];

export function RegistrySection() {
  const [copiedBn, setCopiedBn] = useState(false);

  const handleCopyBn = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY_PROFILE.bnNumber);
      setCopiedBn(true);
      setTimeout(() => setCopiedBn(false), 1800);
    } catch {
      setCopiedBn(false);
    }
  };

  return (
    <Section id="registry" surface="dark">
      <Reveal>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
              Corporate Verification
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light sm:text-4xl">
              Legally registered. Transparently accountable.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-light-muted">
              {COMPANY_PROFILE.name} is an active, registered business entity
              with the Corporate Affairs Commission (CAC) of the Federal Republic
              of Nigeria.
            </p>

            <Card variant="verified" className="mt-8 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 font-mono text-xs font-semibold text-emerald">
                  <span
                    aria-hidden="true"
                    className="status-dot-pulse h-2 w-2 rounded-full bg-emerald"
                  />
                  <span>CAC CERTIFIED // ACTIVE</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyBn}
                  className="rounded border border-line bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-light transition-colors hover:bg-signal hover:text-ink"
                >
                  {copiedBn
                    ? "Copied BN ✓"
                    : `Copy BN: ${COMPANY_PROFILE.bnNumber}`}
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-light-muted">
                All engagements are backed by formal invoicing, clear milestone
                agreements, and verifiable corporate standing in Lagos State,
                Nigeria.
              </p>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card variant="default" className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-line bg-surface-card px-5 py-3.5">
                <span className="font-mono text-xs font-semibold text-light">
                  Corporate Profile
                </span>
                <span className="font-mono text-[11px] text-light-muted">
                  BN: {COMPANY_PROFILE.bnNumber}
                </span>
              </div>

              <dl className="divide-y divide-line">
                {REGISTRY_RECORDS.map((record) => (
                  <div
                    key={record.label}
                    className="grid gap-1 px-5 py-3.5 transition-colors hover:bg-hover-surface sm:grid-cols-12 sm:items-center sm:gap-4"
                  >
                    <dt className="font-mono text-xs text-light-muted sm:col-span-5">
                      {record.label}
                    </dt>
                    <dd
                      className={`font-mono text-xs sm:col-span-7 sm:text-sm ${
                        record.highlight
                          ? "font-semibold text-emerald"
                          : "text-light"
                      }`}
                    >
                      {record.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
