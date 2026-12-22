import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { TiltMotionCard } from "@/components/ui/TiltMotionCard";
import { getProjectBySlug } from "@/lib/api/cms";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Project | 0906 TECHNOLOGIES" };
  }
  return {
    title: `${project.client_name ? `${project.client_name} — ` : ""}${project.title} | 0906 TECHNOLOGIES`,
    description: project.summary,
  };
}

async function ProjectDetailContent({ slug }: { slug: string }) {
  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  return (
    <>
      <PageHero
        routeLabel="Project"
        badgeText={project.industry || "CLIENT ENGAGEMENT"}
        title={project.title}
        description={project.summary}
        actions={
          <>
            <ButtonLink href="/contact" variant="primary" size="lg">
              Build Something Similar &rarr;
            </ButtonLink>
            <ButtonLink href="/projects" variant="outline" size="lg">
              All Projects
            </ButtonLink>
          </>
        }
      />

      <Section surface="dark-elevated">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <TiltMotionCard maxTilt={3} className="p-2">
              <div
                className="relative aspect-video overflow-hidden rounded-xl bg-canvas"
                style={{ position: "relative" }}
              >
                <Image
                  src={
                    project.cover_s3_key?.startsWith("/")
                      ? project.cover_s3_key
                      : "/images/studio-team.jpg"
                  }
                  alt={`${project.client_name || project.title} visual showcase`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="video-reel-motion object-cover"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent"
                />
                <div className="absolute bottom-3 left-4 flex items-center gap-2">
                  <span className="status-dot-pulse h-2 w-2 rounded-full bg-emerald" />
                  <span className="font-mono text-xs font-semibold text-white">
                    {project.client_name || project.title}
                  </span>
                </div>
              </div>
            </TiltMotionCard>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface p-6">
                <p className="font-mono text-xs tracking-widest text-signal uppercase">
                  The Business Goal
                </p>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  {project.challenge ||
                    "The organization needed a clear, dependable digital platform built around their customers and day-to-day team workflow."}
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-6">
                <p className="font-mono text-xs tracking-widest text-emerald uppercase">
                  What We Delivered
                </p>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  {project.solution || project.summary}
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <p className="font-mono text-xs tracking-widest text-light-muted uppercase">
                Engagement Summary
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] text-light-muted uppercase">
                    Client
                  </dt>
                  <dd className="mt-1 font-semibold text-light">
                    {project.client_name || "Confidential Client Partner"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-light-muted uppercase">
                    Industry
                  </dt>
                  <dd className="mt-1 font-semibold text-light">
                    {project.industry || "Business & Digital"}
                  </dd>
                </div>
              </dl>

              {Array.isArray(project.outcomes) && project.outcomes.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-mono text-[11px] text-light-muted uppercase">
                    Key Outcomes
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
                  &larr; Back to all projects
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
