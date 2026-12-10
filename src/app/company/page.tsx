import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RegistrySection } from "@/components/RegistrySection";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { COMPANY_PROFILE } from "@/data/company";

export const metadata: Metadata = {
  title: "About Us | 0906 TECHNOLOGIES",
  description: `About ${COMPANY_PROFILE.name} — Digital & IT consultancy based in Lagos, Nigeria (CAC BN ${COMPANY_PROFILE.bnNumber}).`,
};

export default function CompanyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="About Us"
          badgeText="LAGOS, NIGERIA • WORKING EVERYWHERE"
          title="We help businesses make technology work for them."
          description="0906 Technologies is an independent business and technology practice led by Peter Chima Ogba. We help growing organisations understand their options and turn ideas into practical digital solutions."
          actions={
            <ButtonLink href="/contact" variant="primary" size="lg">
              Get to know us &rarr;
            </ButtonLink>
          }
        />

        <RegistrySection />
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
