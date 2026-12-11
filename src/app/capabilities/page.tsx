import type { Metadata } from "next";
import { Suspense } from "react";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { getPublicBootstrap } from "@/lib/api/cms";

export const metadata: Metadata = {
  title: "Services | 0906 TECHNOLOGIES",
  description:
    "Digital platforms, IT advisory, reliable cloud hosting, and business process automation by 0906 Technologies.",
};

async function DynamicCapabilitiesSection() {
  const bootstrap = await getPublicBootstrap();
  return <CapabilitiesSection capabilities={bootstrap.capabilities} />;
}

export default function CapabilitiesPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Services"
          badgeText="DIGITAL & IT SOLUTIONS"
          title="Digital & IT services built for growing businesses."
          description="From modern company websites and customer portals to IT advisory and workflow automation, we help your business operate smoothly."
          actions={
            <>
              <ButtonLink href="/contact" variant="primary" size="lg">
                Talk through an idea &rarr;
              </ButtonLink>
              <ButtonLink href="/architecture" variant="outline" size="lg">
                How we work
              </ButtonLink>
            </>
          }
        />

        <Suspense fallback={<CapabilitiesSection />}>
          <DynamicCapabilitiesSection />
        </Suspense>

        <Section surface="dark-elevated" bordered={false}>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-light">
                Need a tailored scope for your business?
              </h2>
              <p className="mt-1.5 text-sm text-light-muted">
                Share your requirements and we will outline a clear plan and
                milestone timeline.
              </p>
            </div>
            <ButtonLink href="/contact" variant="primary" size="md">
              Start a Conversation &rarr;
            </ButtonLink>
          </div>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
