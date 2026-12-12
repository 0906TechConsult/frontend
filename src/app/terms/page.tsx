import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { COMPANY_PROFILE } from "@/data/company";

export const metadata: Metadata = {
  title: "Terms of Engagement | 0906 TECHNOLOGIES",
  description:
    "Standard engagement terms, intellectual property ownership, and confidentiality commitments for 0906 Technologies clients.",
};

const TERMS_SECTIONS = [
  {
    title: "1. Scope & Milestone Delivery",
    body: "All client engagements are governed by a written project scope, milestone schedule, and agreed commercial proposal. Changes to scope or timeline are reviewed and approved transparently by both parties before execution.",
  },
  {
    title: "2. Full Client Intellectual Property Ownership",
    body: "Upon completion of agreed project milestones and settlement of corresponding invoices, all custom websites, software deliverables, portals, and digital assets created specifically for your engagement belong entirely to your organization.",
  },
  {
    title: "3. Confidentiality",
    body: "0906 Technologies treats all business plans, client data, credentials, and proprietary workflows shared during discovery, onboarding, or delivery as strictly confidential.",
  },
  {
    title: "4. Governing Entity & Contact",
    body: `${COMPANY_PROFILE.name} is registered with the ${COMPANY_PROFILE.registrar} (BN ${COMPANY_PROFILE.bnNumber}). For formal engagement or procurement inquiries, contact ${COMPANY_PROFILE.email}.`,
  },
] as const;

export default function TermsPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Terms of Engagement"
          badgeText="CLIENT OWNERSHIP • CLEAR GOVERNANCE"
          title="Transparent terms built for long-term client trust."
          description="Our standard commercial principles covering project scope, intellectual property ownership, and confidentiality."
          actions={
            <ButtonLink href="/onboarding" variant="primary" size="md">
              Start Client Onboarding &rarr;
            </ButtonLink>
          }
        />

        <Section surface="dark-elevated">
          <div className="mx-auto max-w-3xl space-y-6">
            {TERMS_SECTIONS.map((item) => (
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
