import type { Metadata } from "next";
import { Suspense } from "react";
import { SupportChatWidget } from "@/components/SupportChatWidget";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { COMPANY_PROFILE } from "@/data/company";
import "./globals.css";

export const metadata: Metadata = {
  title: "0906 Technologies | Business and technology, connected",
  description:
    "0906 Technologies helps growing businesses choose the right technology and turn promising ideas into useful digital solutions. Based in Lagos, Nigeria.",
  keywords: [
    "0906 Technologies",
    "Business technology Nigeria",
    "Digital products Lagos",
    "Technology advice for businesses",
    "Business automation",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: COMPANY_PROFILE.name,
    title: "0906 Technologies | Business and technology, connected",
    description:
      "We help growing businesses find the right technology and make their ideas real.",
  },
};

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: COMPANY_PROFILE.name,
  legalName: COMPANY_PROFILE.name,
  email: COMPANY_PROFILE.email,
  telephone: "+2348086392101",
  foundingDate: "2026-12-02",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lagos",
    addressRegion: "Lagos State",
    addressCountry: "NG",
  },
  identifier: {
    "@type": "PropertyValue",
    name: "CAC Business Number",
    value: COMPANY_PROFILE.bnNumber,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('0906-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme: light)').matches){document.documentElement.setAttribute('data-theme','light');}}catch(e){}})();`,
          }}
        />
        <meta name="theme-color" content="#080a08" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_SCHEMA),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-signal selection:text-ink">
        <a
          href="#main-content"
          className="visually-hidden focus:not-sr-only fixed top-3 left-3 z-50 rounded-md bg-signal px-4 py-2 font-mono text-xs font-semibold text-ink shadow-sm"
        >
          Skip to main content
        </a>
        <CustomCursor />
        {children}
        <Suspense fallback={null}>
          <SupportChatWidget />
        </Suspense>
      </body>
    </html>
  );
}
