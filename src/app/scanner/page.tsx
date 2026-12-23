import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WebsiteScannerView } from "@/components/scanner/WebsiteScannerView";

export const metadata: Metadata = {
  title: "Free Website & Business Health Scanner",
  description:
    "Scan your website for security headers, speed, HTTPS, and SEO readiness in seconds with 0906 Technologies.",
};

export default function ScannerPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1 bg-canvas text-light">
        <WebsiteScannerView />
      </main>
      <Footer />
    </>
  );
}
