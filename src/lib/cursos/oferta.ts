/**
 * Aviso da oferta de lançamento da Academy. O preço e o prazo valem pelo banco da Academy
 * (academy.current_prices); este arquivo só controla até quando o aviso aparece aqui.
 * Se o prazo mudar lá, atualize `termina` aqui.
 */
export const OFERTA_ACADEMY = {
  rotulo: "Oferta de lançamento",
  desconto: 45,
  ultimoDia: "31/12",
  // 01/01/2027 00:00 em Manaus (UTC-4): primeiro instante sem desconto.
  termina: "2027-01-01T04:00:00.000Z",
} as const;

export function ofertaVigente(agora: number): boolean {
  return agora < Date.parse(OFERTA_ACADEMY.termina);
}
