"use client";

import { ArrowRight } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ACADEMY_URL } from "@/lib/cursos/academy";
import { OFERTA_ACADEMY, ofertaVigente } from "@/lib/cursos/oferta";

function assinarRelogio(aoMudar: () => void) {
  const timer = window.setInterval(aoMudar, 60_000);
  return () => window.clearInterval(timer);
}
const vigenteAgora = () => ofertaVigente(Date.now());
const ocultoNoServidor = () => false;

/** Selo da oferta no topo. A página é estática: o prazo é conferido no navegador e o selo some sozinho. */
export function AvisoOferta() {
  const vigente = useSyncExternalStore(assinarRelogio, vigenteAgora, ocultoNoServidor);
  if (!vigente) return null;
  return (
    <a
      href={`${ACADEMY_URL}#formacao`}
      className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-neon/40 bg-fundo/60 py-1.5 pl-1.5 pr-4 text-xs font-semibold text-texto backdrop-blur transition-colors hover:border-neon sm:text-sm"
    >
      <span className="shrink-0 whitespace-nowrap rounded-full bg-neon px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-black">
        {OFERTA_ACADEMY.desconto}% off
      </span>
      <span className="truncate">
        <span className="hidden sm:inline">{OFERTA_ACADEMY.rotulo} na </span>
        <span className="sm:hidden">Oferta na </span>
        Academy até {OFERTA_ACADEMY.ultimoDia}
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-neon" aria-hidden="true" />
    </a>
  );
}
