import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { getPublishedProjects } from "@/lib/api/cms";

export const metadata: Metadata = {
  title: "Case Studies | 0906 TECHNOLOGIES",
  description:
    "Selected enterprise engineering, cloud infrastructure, and digital platform engagements delivered by 0906 Technologies.",
};

async function ProjectsGrid() {
  const projects = await getPublishedProjects();

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-signal">
          Portfolio Registry
        </p>
        <h2 className="mt-3 text-xl font-semibold text-light">
          Case studies are published directly from our backend registry.
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-light-muted">
          Connect the Go backend service or publish engagements in the Partner &amp;
          Staff Portal to display live case studies here.
        </p>
        <div className="mt-6">
          <ButtonLink href="/contact" variant="primary" size="md">
            Discuss Your Project &rarr;
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {projects.map((project, idx) => (
        <Reveal key={project.id} delayMs={idx * 70}>
          <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block rounded-full border border-signal/30 bg-signal-soft px-3 py-1 font-mono text-[11px] font-semibold text-signal">
                  {project.industry || "Enterprise"}
                </span>
                {project.is_featured && (
                  <span className="font-mono text-[10px] uppercase tracking-widest text-emerald">
                    Featured
                  </span>
                )}
              </div>

              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-light">
                {project.title}
              </h2>

              {project.client_name && (
                <p className="mt-1 font-mono text-xs text-light-muted">
                  Client: {project.client_name}
                </p>
              )}

              <p className="mt-4 text-sm leading-relaxed text-light-muted">
                {project.summary}
              </p>

              {Array.isArray(project.outcomes) && project.outcomes.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.outcomes.map((outcome) => (
                    <li
                      key={outcome}
                      className="rounded-lg border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-light"
                    >
                      {outcome}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-7 border-t border-line pt-5">
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-signal transition-colors hover:text-light"
              >
                <span>Read Case Study</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </SpotlightCard>
        </Reveal>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Case Studies"
          badgeText="PROVEN DELIVERY • ENTERPRISE & GROWTH"
          title="Systems engineered for uptime, clarity, and scale."
          description="Explore how 0906 Technologies architects resilient backends, data platforms, and modern customer-facing products."
          actions={
            <>
              <ButtonLink href="/contact" variant="primary" size="lg">
                Start a Project &rarr;
              </ButtonLink>
              <ButtonLink href="/capabilities" variant="outline" size="lg">
                Explore Services
              </ButtonLink>
            </>
          }
        />

        <Section surface="dark-elevated">
          <SectionHeader
            eyebrow="Selected Work"
            title="Live engagements & outcomes"
            description="Pulled dynamically from the 0906 Technologies enterprise CMS."
          />
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
                  <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
                </div>
              }
            >
              <ProjectsGrid />
            </Suspense>
          </div>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
