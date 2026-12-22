import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Contact Us | 0906 TECHNOLOGIES",
  description:
    "Send a quick message or reach 0906 Technologies by email or phone to discuss your business website, digital tools, or IT needs.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Contact"
          badgeText="DIRECT RESPONSE • LAGOS & WORLDWIDE"
          title="Let's talk about your business."
          description="Share what you're looking to build or improve for your business, and our team will respond within one business day."
        />

        <Suspense
          fallback={
            <Section surface="dark-elevated">
              <div className="h-96 animate-pulse rounded-2xl border border-line bg-surface" />
            </Section>
          }
        >
          <ContactSection />
        </Suspense>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
