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
    script.push("https://www.googletagmanager.com");
    connect.push("https://www.google-analytics.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com");
    img.push("https://www.google-analytics.com", "https://*.google-analytics.com", "https://www.googletagmanager.com");
  }
  if (ids.pixel) {
    script.push("https://connect.facebook.net");
    connect.push("https://www.facebook.com", "https://connect.facebook.net");
    img.push("https://www.facebook.com");
  }
  return { script, connect, img };
}
