import type { Metadata } from "next";
import { ArchitectureWorkspace } from "@/components/ArchitectureWorkspace";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Our Approach | 0906 TECHNOLOGIES",
  description:
    "See how 0906 Technologies helps businesses understand their needs and move from ideas to useful technology solutions.",
};

export default function ArchitecturePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          index="03"
          routeLabel="Our approach"
          badgeText="CLEAR, COLLABORATIVE, BUILT AROUND YOU"
          title="The right solution starts with understanding your business."
          description="We work alongside you to identify the opportunity, choose a sensible path, and deliver a useful solution your team can grow with."
          actions={
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              leftIcon={<span aria-hidden="true">&gt;</span>}
            >
              Talk through your goals
            </ButtonLink>
          }
        />

        <ArchitectureWorkspace />
        <FaqSection />
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
