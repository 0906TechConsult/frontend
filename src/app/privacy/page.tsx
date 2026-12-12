import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { COMPANY_PROFILE } from "@/data/company";

export const metadata: Metadata = {
  title: "Privacy Policy | 0906 TECHNOLOGIES",
  description:
    "How 0906 Technologies collects, protects, and manages business and client data in alignment with NDPR and GDPR standards.",
};

const PRIVACY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you submit an inquiry, register your organization through Client Onboarding, or subscribe to updates, we collect only the business contact and project details you provide—such as your name, company name, work email, phone number, and project scope.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your information strictly to evaluate and deliver requested digital and IT services, send project communications, manage client onboarding, and—only where you have opted in—share occasional company updates or service briefings.",
  },
  {
    title: "3. Data Protection & Retention",
    body: "Client records, inquiry attachments, and onboarding submissions are protected with encrypted transport, role-based access controls, and immutable audit logging. We never sell or rent client contact data to third parties.",
  },
  {
    title: "4. Your Rights & Contact",
    body: `You may request access, correction, export, or deletion of your organization's records at any time by contacting ${COMPANY_PROFILE.email} or ${COMPANY_PROFILE.phone}.`,
  },
] as const;

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Privacy Policy"
          badgeText="DATA GOVERNANCE • NDPR & GDPR ALIGNED"
          title="Respecting your business data from day one."
          description="Clear, plain-English commitments on how 0906 Technologies collects, protects, and uses information shared across our platform."
          actions={
            <ButtonLink href="/contact" variant="outline" size="md">
              Contact Data Protection Desk
            </ButtonLink>
          }
        />

        <Section surface="dark-elevated">
          <div className="mx-auto max-w-3xl space-y-6">
            {PRIVACY_SECTIONS.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
              >
                <h2 className="text-lg font-semibold tracking-tight text-light">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  {item.body}
                </p>
              </article>
            ))}

            <p className="pt-2 font-mono text-xs text-light-muted">
              {COMPANY_PROFILE.name} • CAC BN {COMPANY_PROFILE.bnNumber} •{" "}
              {COMPANY_PROFILE.cityRegion}
            </p>
          </div>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
