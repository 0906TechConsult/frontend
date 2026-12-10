import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { getProjectBySlug } from "@/lib/api/cms";

export const metadata: Metadata = {
  title: "Case Study | 0906 TECHNOLOGIES",
};

async function ProjectDetailContent({ slug }: { slug: string }) {
  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  return (
    <>
      <PageHero
        routeLabel="Case Study"
        badgeText={project.industry || "ENTERPRISE ENGAGEMENT"}
        title={project.title}
        description={project.summary}
        actions={
          <>
            <ButtonLink href="/contact" variant="primary" size="lg">
              Build Something Similar &rarr;
            </ButtonLink>
            <ButtonLink href="/projects" variant="outline" size="lg">
              All Case Studies
            </ButtonLink>
          </>
        }
      />

      <Section surface="dark-elevated">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-signal">
                Challenge
              </p>
              <p className="mt-3 text-base leading-relaxed text-light-muted">
                {project.challenge ||
                  "The organization required a resilient, low-latency architecture capable of handling growing operational demand without downtime."}
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                Solution
              </p>
              <p className="mt-3 text-base leading-relaxed text-light-muted">
                {project.solution || project.summary}
              </p>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
                Engagement Metadata
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase text-light-muted">
                    Client
                  </dt>
                  <dd className="mt-1 font-semibold text-light">
                    {project.client_name || "Confidential Enterprise Partner"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase text-light-muted">
                    Industry
                  </dt>
                  <dd className="mt-1 font-semibold text-light">
                    {project.industry || "Technology"}
                  </dd>
                </div>
              </dl>

              {Array.isArray(project.outcomes) && project.outcomes.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-mono text-[11px] uppercase text-light-muted">
                    Verified Outcomes
                  </p>
                  <ul className="mt-3 space-y-2">
                    {project.outcomes.map((o) => (
                      <li
                        key={o}
                        className="flex items-start gap-2 text-sm text-light"
                      >
                        <span className="text-emerald" aria-hidden="true">
                          ✓
                        </span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 border-t border-line pt-5">
                <Link
                  href="/projects"
                  className="font-mono text-xs text-signal hover:underline"
                >
                  &larr; Back to all case studies
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <Section surface="dark">
              <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
            </Section>
          }
        >
          <ProjectDetailResolver params={params} />
        </Suspense>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}

async function ProjectDetailResolver({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectDetailContent slug={slug} />;
}
