"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import {
  CONSENT_EVENT,
  OPEN_CONSENT_EVENT,
  readConsent,
  saveConsent,
  trackLead,
  type Consent,
} from "@/lib/analytics/track";

type AnalyticsProps = {
  ga: string | null;
  pixel: string | null;
  /** Domínios entre os quais o Google Analytics mantém a mesma visita (site e Academy). */
  linkerDomains: string[];
};

function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Google Analytics 4 e pixel da Meta, carregados somente depois de "Aceitar" no aviso de cookies.
 *  Mesma lógica da Brimajor Academy (brimajor-academy/components/analytics.tsx): mantenha as duas iguais. */
export function Analytics({ ga, pixel, linkerDomains }: AnalyticsProps) {
  // undefined no servidor e na hidratação: o aviso só aparece depois que o navegador lê a escolha salva.
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => undefined);
  const [reopened, setReopened] = useState(false);
  const bannerOpen = consent === null || reopened;
  const pathname = usePathname();
  const firstPath = useRef(true);

  useEffect(() => {
    const onOpen = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  // Navegação interna: o Google Analytics mede pelo histórico; o pixel precisa do PageView.
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (consent === "aceito") window.fbq?.("track", "PageView");
  }, [pathname, consent]);

  // Cliques para o WhatsApp contam como contato (lead).
  useEffect(() => {
    if (consent !== "aceito") return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href^='https://wa.me/']");
      if (link) trackLead("whatsapp");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [consent]);

  if (!ga && !pixel) return null;
  const granted = consent === "aceito";

  const choose = (value: Consent) => {
    saveConsent(value);
    setReopened(false);
  };

  return (
    <>
      {granted && ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});gtag('config','${ga}',{linker:{domains:${JSON.stringify(linkerDomains)}}});`}
          </Script>
        </>
      )}
      {granted && pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('consent','grant');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
      {bannerOpen && (
        <section
          role="region"
          aria-labelledby="consent-title"
          className="fixed inset-x-3 bottom-3 z-[90] grid gap-4 rounded-2xl border border-linha-forte bg-superficie/95 p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.95)] backdrop-blur sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[30rem]"
        >
          <div>
            <h2 id="consent-title" className="font-display text-base font-semibold">Cookies de medição</h2>
            <p className="mt-2 text-sm leading-relaxed text-suave">
              Com a sua permissão, usamos o Google Analytics e o pixel da Meta para entender como o site é usado e
              medir nossos anúncios. Sem isso, o site funciona normalmente.{" "}
              <Link href="/privacidade" className="text-neon underline underline-offset-4 hover:text-white">Saiba mais</Link>.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => choose("recusado")} className="min-h-11 rounded-full border border-linha-forte px-5 text-sm font-semibold text-texto transition-colors hover:border-neon">
              Recusar
            </button>
            <button type="button" onClick={() => choose("aceito")} className="min-h-11 rounded-full bg-primaria px-5 text-sm font-semibold text-white transition-colors hover:bg-neon hover:text-black">
              Aceitar
            </button>
          </div>
        </section>
      )}
    </>
  );
}

/** Link do rodapé para rever a escolha de cookies. */
export function ConsentPreferencesLink() {
  return (
    <button type="button" className="inline-flex min-h-11 items-center text-left hover:text-white" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      Preferências de cookies
    </button>
  );
}
