import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Contact Us | 0906 TECHNOLOGIES",
  description:
    "Reach 0906 Technologies at No 5, Owodunni Street, Onipanu, Lagos State, Nigeria—or send a quick message to start a business conversation.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Contact"
          badgeText="DIRECT ACCESS • LAGOS, NIGERIA"
          title="Let's talk about your business goals."
          description="No complicated forms or technical jargon. Tell us what you need in plain language, or reach our Lagos office directly."
        />

        <ContactSection />
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
