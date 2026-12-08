// IDs do Google Analytics 4 e do pixel da Meta, lidos do ambiente (Render).
// Sem eles, nada de medição é carregado, nem o aviso de cookies aparece.

export type AnalyticsIds = { ga: string | null; pixel: string | null };

export function analyticsIds(env: NodeJS.ProcessEnv = process.env): AnalyticsIds {
  const ga = env.GA_MEASUREMENT_ID?.trim().toUpperCase() ?? "";
  const pixel = env.META_PIXEL_ID?.trim() ?? "";
  return {
    ga: /^G-[A-Z0-9]{4,20}$/.test(ga) ? ga : null,
    pixel: /^\d{6,20}$/.test(pixel) ? pixel : null,
  };
}

/** Origens externas que o navegador precisa liberar (CSP) para cada ferramenta configurada. */
export function analyticsOrigins(ids: AnalyticsIds) {
  const script: string[] = [];
  const connect: string[] = [];
  const img: string[] = [];
  if (ids.ga) {
    // Hosts do GA4 e, com o Google Ads vinculado, do DoubleClick e do google.com (guia de CSP do Google).
    const google = ["https://*.google-analytics.com", "https://analytics.google.com", "https://*.analytics.google.com",
      "https://*.googletagmanager.com", "https://*.g.doubleclick.net", "https://www.google.com", "https://www.google.com.br"];
    script.push("https://*.googletagmanager.com");
    connect.push(...google);
    img.push(...google);
  }
  if (ids.pixel) {
    script.push("https://connect.facebook.net");
    connect.push("https://www.facebook.com", "https://connect.facebook.net");
    img.push("https://www.facebook.com");
  }
  return { script, connect, img };
}
