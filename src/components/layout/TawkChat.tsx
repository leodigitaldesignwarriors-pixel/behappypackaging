"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, getCookieConsent } from "@/components/layout/CookieConsentBanner";
import { siteConfig } from "@/data/site";

/**
 * Tawk.to live chat.
 *
 * Only renders once the visitor has accepted cookies, because Tawk sets its own
 * tracking cookies and the consent banner promises third-party scripts load
 * only after acceptance. Renders nothing while siteConfig.chat.tawkId is empty,
 * so the widget turns on by dropping the id into the config — no code change.
 */
export default function TawkChat() {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const sync = () => setAccepted(getCookieConsent() === "accepted");
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  const tawkId = siteConfig.chat.tawkId;
  if (!tawkId || !accepted) return null;

  return <Script id="tawk-to" strategy="lazyOnload" src={`https://embed.tawk.to/${tawkId}`} />;
}
