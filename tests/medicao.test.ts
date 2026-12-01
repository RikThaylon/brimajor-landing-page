import { describe, expect, it } from "vitest";
import { analyticsIds, analyticsOrigins } from "@/lib/analytics/ids";
import { politicaDeConteudo } from "../next.config";

const ambiente = (valores: Record<string, string>) => valores as unknown as NodeJS.ProcessEnv;

describe("medição (Google Analytics e pixel da Meta)", () => {
  it("aceita só IDs no formato oficial", () => {
    expect(analyticsIds(ambiente({ GA_MEASUREMENT_ID: "g-abc1234567", META_PIXEL_ID: "1234567890123" }))).toEqual({ ga: "G-ABC1234567", pixel: "1234567890123" });
    expect(analyticsIds(ambiente({ GA_MEASUREMENT_ID: "G-1'; script-src *", META_PIXEL_ID: "abc" }))).toEqual({ ga: null, pixel: null });
    expect(analyticsIds(ambiente({}))).toEqual({ ga: null, pixel: null });
  });

  it("sem IDs, a CSP continua fechada para origens externas", () => {
    const csp = politicaDeConteudo(ambiente({ NODE_ENV: "production" }));
    expect(csp).toContain("connect-src 'self';");
    expect(csp).not.toMatch(/google|facebook/);
  });

  it("com IDs, a CSP libera só os endereços do Google Analytics e da Meta", () => {
    const csp = politicaDeConteudo(ambiente({ NODE_ENV: "production", GA_MEASUREMENT_ID: "G-ABC1234567", META_PIXEL_ID: "1234567890123" }));
    const origens = analyticsOrigins({ ga: "G-ABC1234567", pixel: "1234567890123" });
    for (const origem of [...origens.script, ...origens.connect, ...origens.img]) expect(csp).toContain(origem);
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toMatch(/(^|\s)\*(\s|;|$)/);
  });
});
