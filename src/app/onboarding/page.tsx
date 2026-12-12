import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OnboardingForm } from "@/components/OnboardingForm";
import { ScrollEnhancer } from "@/components/ScrollEnhancer";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Client Onboarding | 0906 TECHNOLOGIES",
  description:
    "Register your company with 0906 Technologies, share your project scope, and kick off your digital engagement.",
};

export default function OnboardingPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <PageHero
          routeLabel="Client Onboarding"
          badgeText="BUSINESS REGISTRATION • PROJECT SCOPING"
          title="Register your business and kick off with clarity."
          description="Share your company details, project scope, and timeline in three simple steps so our team can prepare your delivery workspace."
        />

        <Suspense
          fallback={
            <Section surface="dark-elevated">
              <div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl border border-line bg-surface" />
            </Section>
          }
        >
          <OnboardingForm />
        </Suspense>
      </main>
      <Footer />
      <ScrollEnhancer />
    </>
  );
}
