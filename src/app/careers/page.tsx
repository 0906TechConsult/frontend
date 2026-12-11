import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { COMPANY_PROFILE, TRAINING_PROGRAMS } from "@/data/company";

export const metadata: Metadata = {
  title: "Careers & Team Training | 0906 TECHNOLOGIES",
  description:
    "Explore career updates at 0906 Technologies and book practical corporate & team digital training workshops for your business.",
};

const TRAINING_FORMATS = [
  {
    label: "On-Site Workshops",
    detail: "We come directly to your office for focused, hands-on sessions.",
  },
  {
    label: "Live Remote Training",
    detail: "Interactive virtual sessions for distributed teams anywhere.",
  },
  {
    label: "Tailored Curriculum",
    detail: "Built around the actual tools and workflows your business uses.",
  },
  {
    label: "Ongoing Support",
    detail: "Clear follow-up guides so your team retains what they learn.",
  },
] as const;

export default function CareersPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Careers & Training"
          badgeText="NOT CURRENTLY ONBOARDING • TEAM TRAINING OPEN"
          title="Grow with us—or invite us to train your team."
          description="While we are not actively onboarding new roles right now, 0906 Technologies partners with organizations to train teams on modern digital and IT tools."
          actions={
            <>
              <ButtonLink href="/contact" variant="primary" size="lg">
                Book Team Training &rarr;
              </ButtonLink>
              <ButtonLink href="#openings" variant="outline" size="lg">
                Hiring Status
              </ButtonLink>
            </>
          }
        />

        {/* Corporate & Team Training Programs */}
        <Section id="training" surface="dark-elevated" className="bg-crosshair-grid">
          <Reveal>
            <SectionHeader
              eyebrow="Corporate & Business Training"
              title="Practical, hands-on training for your staff."
              description="Want us to come train your team? We deliver clear, business-focused workshops that help your people use digital systems confidently."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TRAINING_PROGRAMS.map((program, idx) => (
              <Reveal key={program.id} delayMs={idx * 80}>
                <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-7">
                  <div>
                    <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                      {program.audience}
                    </span>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-light">
                      {program.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-light-muted">
                      {program.summary}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-line pt-4">
                      {program.outcomes.map((outcome) => (
                        <li
                          key={outcome}
                          className="flex items-start gap-2.5 text-sm text-light/90"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 font-mono text-xs font-bold text-emerald"
                          >
                            ✓
                          </span>
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-line pt-4">
                    <ButtonLink
                      href="/contact"
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Request this training &rarr;
                    </ButtonLink>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>

          {/* Delivery Formats Strip */}
          <Reveal delayMs={120}>
            <div className="mt-12 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {TRAINING_FORMATS.map((format) => (
                <div key={format.label} className="p-5 sm:p-6">
                  <p className="text-sm font-semibold text-light">
                    {format.label}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-light-muted">
                    {format.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>

        {/* Transparent Hiring Status Section */}
        <Section id="openings" surface="dark" bordered={false}>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-line bg-surface p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-card px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-light-muted">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-amber-400"
                  />
                  Not Currently Onboarding
                </span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
                  No open positions at this moment.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  Our team is currently focused on active client engagements and
                  training programs. If you&apos;d like to introduce yourself for
                  future project collaborations, feel free to send a brief note
                  with your work.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${COMPANY_PROFILE.email}?subject=Future%20Collaboration%20-%200906%20Technologies`}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-line-strong bg-canvas px-6 py-3 text-sm font-semibold text-light transition-colors hover:border-signal hover:text-signal"
                >
                  Introduce yourself &rarr;
                </a>
                <ButtonLink href="/contact" variant="primary" size="lg">
                  Book Team Training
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
