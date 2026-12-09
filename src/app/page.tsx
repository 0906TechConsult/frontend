import { ArchitectureWorkspace } from "@/components/ArchitectureWorkspace";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ScrollShowcase } from "@/components/ScrollShowcase";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <ScrollShowcase />
        <ArchitectureWorkspace />
        <FaqSection />

        {/* Ready-to-Build CTA Band */}
        <Section surface="dark-elevated" bordered={false}>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-signal/30 bg-canvas p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-widest text-signal">
                  A good place to start
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-light sm:text-3xl">
                  Have an idea or business challenge in mind?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-light-muted sm:text-base">
                  Tell us what you’re working towards. We’ll help you explore where technology can make a meaningful difference.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <ButtonLink
                  href="/contact"
                  variant="primary"
                  size="lg"
                  leftIcon={<span aria-hidden="true">&gt;</span>}
                >
                  Start a conversation
                </ButtonLink>
                <ButtonLink href="/company" variant="outline" size="lg">
                  About 0906 Tech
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
