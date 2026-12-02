import { describe, expect, it } from "vitest";
import { OFERTA_ACADEMY, ofertaVigente } from "@/lib/cursos/oferta";

describe("aviso da oferta da Academy", () => {
  it("aparece até 31/12 23h59 em Manaus e some na virada", () => {
    expect(ofertaVigente(Date.parse("2026-12-31T23:59:59-04:00"))).toBe(true);
    expect(ofertaVigente(Date.parse("2027-01-01T00:00:00-04:00"))).toBe(false);
    expect(ofertaVigente(Date.parse("2027-03-01T12:00:00Z"))).toBe(false);
  });

  it("anuncia o mesmo desconto e o mesmo prazo da Academy", () => {
    expect(OFERTA_ACADEMY.desconto).toBe(45);
    expect(OFERTA_ACADEMY.ultimoDia).toBe("31/12");
    expect(OFERTA_ACADEMY.termina).toBe("2027-01-01T04:00:00.000Z");
  });
});
