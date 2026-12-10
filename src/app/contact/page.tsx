import type { Metadata } from "next";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Contact | 0906 TECHNOLOGIES",
  description:
    "Start a digital or IT consultancy conversation with 0906 Technologies in Lagos, Nigeria.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Contact"
          badgeText="DIRECT PRINCIPAL ACCESS"
          title="Initiate a business conversation."
          description="Submit your project brief below or reach out directly via email or telephone to schedule a discovery session."
        />

        <ContactSection />
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
