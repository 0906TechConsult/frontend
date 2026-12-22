import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import {
  CASE_STUDIES,
  COMPANY_PROFILE,
  OPERATING_PRINCIPLES,
} from "@/data/company";
import { getPublicBootstrap } from "@/lib/api/cms";

const PRACTICE_DIVISIONS = [
  {
    code: "01",
    title: "Digital Product Engineering",
    summary:
      "Websites, custom web applications, client & e-learning portals, and standalone iOS/Android mobile apps built for speed and longevity.",
    deliverables: [
      "Company & Enterprise Web Platforms",
      "Standalone & API-Connected Mobile Apps",
      "Customer & E-Learning Portals",
    ],
  },
  {
    code: "02",
    title: "Workflow Automation & Growth",
    summary:
      "Connecting internal business tools, automating repetitive follow-ups, and deploying structured email marketing and digital visibility.",
    deliverables: [
      "CRM & Email Marketing Integration",
      "Automated Reporting & Intake",
      "Cross-Tool Process Synchronization",
    ],
  },
  {
    code: "03",
    title: "Cloud Operations & Reliability",
    summary:
      "Production cloud architecture, automated encrypted backups, SSL/security hardening, and continuous uptime monitoring.",
    deliverables: [
      "Managed Cloud Deployment",
      "Automated Backups & Recovery",
      "24/7 Health & Security Monitoring",
    ],
  },
  {
    code: "04",
    title: "IT Strategy & Advisory",
    summary:
      "Independent technical leadership for organizations evaluating software investments, system upgrades, or vendor consolidation.",
    deliverables: [
      "Technology Roadmaps & Audits",
      "Vendor & Architecture Reviews",
      "Executive Technical Guidance",
    ],
  },
] as const;

async function LeadershipSection() {
  const { team } = await getPublicBootstrap();
  if (!team || team.length === 0) return null;

  return (
    <Section surface="dark-elevated">
      <Reveal>
        <SectionHeader
          eyebrow="Leadership"
          title="Senior accountability on every engagement."
          description="Direct collaboration with experienced engineers and technology advisors."
        />
      </Reveal>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((member, idx) => (
          <Reveal key={member.id} delayMs={idx * 70}>
            <SpotlightCard className="h-full p-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
                {member.role_title}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-light">
                {member.full_name}
              </h3>
              {member.bio && (
                <p className="mt-3 text-sm leading-relaxed text-light-muted">
                  {member.bio}
                </p>
              )}
              {member.linkedin_url && (
                <a
                  href={member.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block font-mono text-xs text-signal hover:underline"
                >
                  LinkedIn &rarr;
                </a>
              )}
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export const metadata: Metadata = {
  title: "About Us | 0906 TECHNOLOGIES",
  description: `${COMPANY_PROFILE.name} — An independent software and IT consultancy helping organizations build dependable digital platforms, mobile apps, and automated operations.`,
};

export default function CompanyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="About Us"
          badgeText={`REGISTERED ENTITY • ${COMPANY_PROFILE.bnNumber}`}
          title="An independent software and IT consultancy built for business reliability."
          description="0906 Technologies partners with ambitious organizations to engineer dependable web platforms, standalone mobile apps, automated workflows, and resilient cloud systems."
          actions={
            <>
              <ButtonLink
                href="/contact"
                variant="primary"
                size="lg"
                rightIcon={<ArrowRightIcon className="h-4 w-4" />}
              >
                Partner with Us
              </ButtonLink>
              <ButtonLink href="/projects" variant="outline" size="lg">
                View Client Work
              </ButtonLink>
            </>
          }
        />

        {/* 1. Corporate Thesis & Accountability Profile */}
        <Section surface="dark-elevated">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-widest text-signal">
                Who We Are
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light text-balance sm:text-4xl">
                Structured engineering, commercial clarity, and long-term ownership.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-light-muted">
                Growing organizations depend on reliable technology for customer
                trust and daily execution—yet too many are held back by
                fragmented tools, missed deadlines, or opaque vendors.
              </p>
              <p className="mt-4 text-base leading-relaxed text-light-muted">
                {COMPANY_PROFILE.name} operates as a structured technology
                partner. Every engagement follows defined milestones, weekly
                executive previews, and clean documentation so your leadership
                team stays in full control from discovery through launch and
                ongoing support.
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Legal Registration
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    {COMPANY_PROFILE.bnNumber} (Nigeria)
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Core Practice
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    Software, Mobile &amp; IT Systems
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Operating Base
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    Lagos &bull; Remote Worldwide
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-light-muted">
                    Asset Ownership
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    100% Client IP &amp; Accounts
                  </dd>
                </div>
              </dl>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-6">
              <div
                className="relative aspect-4/3 overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
                style={{ position: "relative" }}
              >
                <Image
                  src="/images/studio-team.jpg"
                  alt="0906 Technologies team collaborating on business solutions"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
            </Reveal>
          </div>
        </Section>

        {/* 2. Organizational Structure & Practice Divisions */}
        <Section surface="dark">
          <Reveal>
            <SectionHeader
              eyebrow="Company Structure"
              title="Four specialized practice areas under one roof."
              description="Organized into dedicated engineering, automation, cloud, and advisory functions so your systems work together seamlessly."
            />
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {PRACTICE_DIVISIONS.map((div, idx) => (
              <Reveal key={div.code} delayMs={idx * 60}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tracking-widest text-signal">
                        DIVISION {div.code}
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight text-light">
                      {div.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-light-muted">
                      {div.summary}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-line pt-4">
                    {div.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-light-muted"
                      >
                        <CheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* 3. Proven Client Track Record */}
        <Section surface="dark-elevated">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeader
                eyebrow="Client Track Record"
                title="Trusted by growing organizations across industries."
                description="Real partnerships spanning real estate, media, ministry, and corporate education."
              />
              <ButtonLink href="/projects" variant="outline" size="sm">
                Explore All Work &rarr;
              </ButtonLink>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CASE_STUDIES.map((study, idx) => (
              <Reveal key={study.id} delayMs={idx * 60}>
                <Link
                  href={`/projects/${study.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-canvas p-5 transition-colors hover:border-signal"
                >
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-signal uppercase">
                      {study.industry}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-light group-hover:text-signal">
                      {study.client_name}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-light-muted">
                      {study.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-block font-mono text-[11px] font-medium text-light-muted group-hover:text-signal">
                    View Engagement &rarr;
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* 4. Governance & Delivery Standards */}
        <Section surface="dark" className="bg-crosshair-grid">
          <Reveal>
            <SectionHeader
              eyebrow="Governance & Standards"
              title="Built around reliability, clarity, and client ownership."
              description="Every engagement is structured to give business leaders confidence at every milestone."
            />
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {OPERATING_PRINCIPLES.map((item, idx) => (
              <Reveal key={item.title} delayMs={idx * 80}>
                <SpotlightCard className="h-full p-6 sm:p-7">
                  <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                    {item.tag}
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-light">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-light-muted">
                    {item.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* Leadership (Hydrated from CMS when published) */}
        <Suspense fallback={null}>
          <LeadershipSection />
        </Suspense>

        {/* Closing CTA Band */}
        <Section surface="dark-elevated" bordered={false}>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-line bg-canvas p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-widest text-signal">
                  Next Step
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
                  Ready to formalize your next digital initiative?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  Register your organization for onboarding or schedule a
                  discovery session with our team.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="/onboarding"
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                >
                  Register Your Business
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline" size="lg">
                  Contact Us
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
