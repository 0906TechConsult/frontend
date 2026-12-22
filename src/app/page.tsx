import { Suspense } from "react";
import { connection } from "next/server";
import { ArchitectureWorkspace } from "@/components/ArchitectureWorkspace";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { PartnersTestimonialsSection } from "@/components/PartnersTestimonialsSection";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ScrollShowcase } from "@/components/ScrollShowcase";
import { SmartOperationsSection } from "@/components/SmartOperationsSection";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { getPublicBootstrap } from "@/lib/api/cms";

async function DynamicFaqSection() {
  await connection();
  const bootstrap = await getPublicBootstrap();
  return <FaqSection faqs={bootstrap.faqs} />;
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <ScrollShowcase />
        <PartnersTestimonialsSection />
        <ArchitectureWorkspace />
        <SmartOperationsSection />
        <Suspense fallback={<FaqSection />}>
          <DynamicFaqSection />
        </Suspense>

        {/* Ready-to-Partner CTA Band */}
        <Section surface="dark" bordered={false}>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-line bg-canvas p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-widest text-light-muted">
                  Ready to Partner
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
                  Ready to upgrade your company&apos;s digital &amp; IT experience?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  Start a direct conversation with 0906 Technologies—practical
                  solutions, clear timelines, and dependable support.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <ButtonLink
                  href="/onboarding"
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRightIcon className="h-4 w-4" />}
                >
                  Register Your Business
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline" size="lg">
                  Contact Our Team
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
