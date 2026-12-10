import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex flex-1 items-center bg-canvas bg-crosshair-grid py-28">
        <Container className="text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-signal">
            Page Not Found
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-light sm:text-5xl">
            We couldn&apos;t find that page.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-light-muted">
            The link may have moved or been updated. Return to the overview or
            reach out to our team directly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/" variant="primary" size="lg">
              Back to Overview
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline" size="lg">
              Contact Us
            </ButtonLink>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
