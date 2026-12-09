import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Let’s Talk | 0906 TECHNOLOGIES",
  description: "Tell us what your business is working towards and explore how the right technology can help.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          index="05"
          routeLabel="Contact"
          badgeText="LET’S START WITH A CONVERSATION"
          title="Tell us what you’re hoping to make possible."
          description="Share a little about your business, idea, or challenge. You don’t need a technical brief to get started."
        />

        <ContactSection />
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
