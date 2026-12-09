import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RegistrySection } from "@/components/RegistrySection";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { COMPANY_PROFILE } from "@/data/company";

export const metadata: Metadata = {
  title: "Company | 0906 TECHNOLOGIES",
  description: `Meet ${COMPANY_PROFILE.name}, helping growing businesses connect their goals with useful technology from Lagos, Nigeria.`,
};

export default function CompanyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          index="04"
          routeLabel="About us"
          badgeText="LAGOS, NIGERIA • WORKING EVERYWHERE"
          title="We help businesses make technology work for them."
          description="0906 Technologies is an independent business and technology practice led by Peter Chima Ogba. We help growing organisations understand their options and turn ideas into practical digital solutions."
          actions={
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              leftIcon={<span aria-hidden="true">&gt;</span>}
            >
              Get to know us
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
