import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { COMPANY_PROFILE, OPERATING_PRINCIPLES } from "@/data/company";
import { getPublicBootstrap } from "@/lib/api/cms";

async function LeadershipSection() {
  const { team } = await getPublicBootstrap();
  if (!team || team.length === 0) return null;

  return (
    <Section surface="dark-elevated">
      <Reveal>
        <SectionHeader
          eyebrow="Leadership"
          title="The team behind 0906 Technologies."
          description="Direct access to senior engineers and advisors."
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
  description: `${COMPANY_PROFILE.name} — Helping growing organizations and enterprises build dependable digital platforms, streamline operations, and scale their IT experience.`,
};

export default function CompanyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="About Us"
          badgeText="LAGOS, NIGERIA • SERVING BUSINESSES GLOBALLY"
          title="A technology partner built for business clarity and reliable execution."
          description="0906 Technologies partners with ambitious companies to build dependable websites, custom business portals, cloud infrastructure, and practical IT systems."
          actions={
            <>
              <ButtonLink href="/contact" variant="primary" size="lg">
                Partner with us &rarr;
              </ButtonLink>
              <ButtonLink href="/capabilities" variant="outline" size="lg">
                Explore Services
              </ButtonLink>
            </>
          }
        />

        {/* Executive Overview & Studio Visual */}
        <Section surface="dark-elevated">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-widest text-signal">
                Who We Are
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-light text-balance sm:text-4xl">
                Bridging business strategy and dependable digital systems.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-light-muted">
                Modern businesses rely on digital infrastructure for customer
                trust, daily operations, and sustainable growth. Yet too many
                organizations are slowed down by fragmented tools, unreliable
                vendors, or overly complex software.
              </p>
              <p className="mt-4 text-base leading-relaxed text-light-muted">
                {COMPANY_PROFILE.name} exists to make enterprise-grade digital
                and IT execution straightforward—delivering clean, scalable
                platforms and practical advisory tailored to how your business
                actually operates.
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                    Practice Focus
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    Software &amp; IT Consultancy
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-light-muted">
                    Operating Base
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-light">
                    {COMPANY_PROFILE.cityRegion}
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

        {/* Operating Principles */}
        <Section surface="dark" className="bg-crosshair-grid">
          <Reveal>
            <SectionHeader
              eyebrow="How We Operate"
              title="Built around reliability, clarity, and client ownership."
              description="Every engagement is structured to give business leaders confidence at every stage."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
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
                  Ready to discuss your company&apos;s digital roadmap?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  Reach out to schedule a focused discovery conversation with our
                  team.
                </p>
              </div>
              <ButtonLink href="/contact" variant="primary" size="lg">
                Start a Conversation &rarr;
              </ButtonLink>
            </div>
          </Reveal>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
