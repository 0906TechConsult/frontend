import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RegistrySection } from "@/components/RegistrySection";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { COMPANY_PROFILE } from "@/data/company";

export const metadata: Metadata = {
  title: "Corporate Registry | 0906 TECHNOLOGIES",
  description: `Official Corporate Affairs Commission (CAC) Nigeria registration details for ${COMPANY_PROFILE.name} (BN ${COMPANY_PROFILE.bnNumber}).`,
};

export default function RegistryPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          index="04"
          routeLabel="Registry"
          badgeText={`CAC BN ${COMPANY_PROFILE.bnNumber} • ${COMPANY_PROFILE.status}`}
          title="Verified Corporate Credentials."
          description="Transparent corporate standing registered with the Corporate Affairs Commission (CAC) of the Federal Republic of Nigeria."
          actions={
            <ButtonLink
              href="/contact"
              variant="primary"
              size="lg"
              leftIcon={<span aria-hidden="true">&gt;</span>}
            >
              Contact Principal Office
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
