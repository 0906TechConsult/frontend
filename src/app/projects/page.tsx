import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ProjectsShowcase } from "@/components/ProjectsShowcase";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section, SectionHeader } from "@/components/ui/Section";
import { getPublishedProjects } from "@/lib/api/cms";

export const metadata: Metadata = {
  title: "Projects | 0906 TECHNOLOGIES",
  description:
    "Explore how 0906 Technologies helps real estate firms, ministries, and training providers modernize their websites, portals, and digital operations.",
};

async function ProjectsContent() {
  await connection();
  const projects = await getPublishedProjects();
  return <ProjectsShowcase projects={projects} />;
}

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Projects"
          badgeText="CLIENT WORK • REAL BUSINESS OUTCOMES"
          title="Digital platforms and systems built for real business growth."
          description="See how we partner with growing organizations to redesign websites, launch client and learning portals, and simplify everyday operations."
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
            title="Client partnerships & outcomes"
            description="Filter by industry to see how we help organizations strengthen customer trust, connect with their audience, and work more efficiently."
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
              <ProjectsContent />
            </Suspense>
          </div>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
