"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import {
  CONSENT_STORAGE_KEY,
  type CookieConsentState,
} from "./CookieConsentBanner";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

export function AnalyticsScripts() {
  const pathname = usePathname();
  const isInternalPortal =
    pathname?.startsWith("/portal") || pathname?.startsWith("/client-portal");
  const [consent, setConsent] = useState<CookieConsentState | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (saved) setConsent(JSON.parse(saved) as CookieConsentState);
      } catch {
        // Ignore storage errors
      }
    });

    const onUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<CookieConsentState>).detail;
      if (detail) setConsent(detail);
    };
    window.addEventListener("0906:consent-updated", onUpdate);
    return () => window.removeEventListener("0906:consent-updated", onUpdate);
  }, []);

  if (isInternalPortal || !consent) return null;

  return (
    <>
      {consent.analytics && GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="0906-ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}

      {(consent.analytics || consent.marketing) && GTM_ID && (
        <Script id="0906-gtm-init" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      )}

      {consent.marketing && META_PIXEL_ID && (
        <Script id="0906-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
