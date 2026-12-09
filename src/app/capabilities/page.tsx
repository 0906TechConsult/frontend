import type { Metadata } from "next";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Capabilities | 0906 TECHNOLOGIES",
  description:
    "Custom software engineering, technical consultancy, cloud infrastructure, and AI workflow automation by 0906 Technologies.",
};

export default function CapabilitiesPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          index="02"
          routeLabel="Capabilities"
          badgeText="BUSINESS AND TECHNOLOGY, CONNECTED"
          title="Find the right technology for what you want to achieve."
          description="We help growing businesses make sense of technology, choose a practical direction, and turn ideas into tools and services people can use."
          actions={
            <>
              <ButtonLink
                href="/contact"
                variant="primary"
                size="lg"
                leftIcon={<span aria-hidden="true">&gt;</span>}
              >
                Talk through an idea
              </ButtonLink>
              <ButtonLink href="/architecture" variant="outline" size="lg">
                How we work
              </ButtonLink>
            </>
          }
        />

        <CapabilitiesSection />

        <Section surface="dark-elevated" bordered={false}>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold text-light">
                Not sure where to start?
              </h2>
              <p className="mt-1.5 text-sm text-light-muted">
                Tell us what your business is trying to improve. We’ll help you explore the next step.
              </p>
            </div>
            <ButtonLink href="/contact" variant="primary" size="md">
              &gt; Open Project Brief
            </ButtonLink>
          </div>
        </Section>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
