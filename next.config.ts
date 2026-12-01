import type { NextConfig } from "next";

import { analyticsIds, analyticsOrigins } from "./src/lib/analytics/ids.ts";

// CSP: fontes servidas pelo próprio site (next/font) e banco lido só no servidor. Google Analytics e
// pixel da Meta só entram quando GA_MEASUREMENT_ID e META_PIXEL_ID estão configurados.
// 'unsafe-eval' só em desenvolvimento (recarga do Next); 'unsafe-inline' é exigido pelos scripts de hidratação do Next.
export function politicaDeConteudo(env: NodeJS.ProcessEnv = process.env) {
  const desenvolvimento = env.NODE_ENV !== "production";
  const externo = analyticsOrigins(analyticsIds(env));
  const lista = (origens: string[]) => origens.map((origem) => ` ${origem}`).join("");
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${desenvolvimento ? " 'unsafe-eval'" : ""}${lista(externo.script)}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `img-src 'self' data: blob:${lista(externo.img)}`,
    `connect-src 'self'${lista(externo.connect)}`,
    "worker-src 'self' blob:",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

const cabecalhosDeSeguranca = () => [
  { key: "Content-Security-Policy", value: politicaDeConteudo() },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Evita a falha de captura do `tsc --showConfig` do Next em ambientes Node 24.
  experimental: {
    useTypeScriptCli: false,
  },
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosDeSeguranca() }];
  },
};

export default nextConfig;
