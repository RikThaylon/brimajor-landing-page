"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { COM_MOVIMENTO } from "@/lib/gsap";
import type { ControleCena, OpcoesCena } from "@/three/base";

type Tipo = "chip" | "rede";

type ModuloCena = { montarCena: (canvas: HTMLCanvasElement, opcoes: OpcoesCena) => ControleCena };

const CARREGAR: Record<Tipo, () => Promise<ModuloCena>> = {
  chip: () => import("@/three/cena-chip"),
  rede: () => import("@/three/cena-rede"),
};

function observarMovimento(atualizar: () => void) {
  const consulta = window.matchMedia(COM_MOVIMENTO);
  consulta.addEventListener("change", atualizar);
  return () => consulta.removeEventListener("change", atualizar);
}

const permiteMovimento = () => window.matchMedia(COM_MOVIMENTO).matches;
const movimentoNoServidor = () => false;

let capacidadeVerificada: boolean | undefined;

/**
 * O 3D só compensa com aceleração de vídeo de verdade. Em WebGL por software (SwiftShader, llvmpipe),
 * no modo economia de dados ou com pouca memória, a imagem estática do mesmo modelo é mais rápida e igual.
 */
function aparelhoComporta3D(): boolean {
  if (capacidadeVerificada !== undefined) return capacidadeVerificada;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  let resultado = !nav.connection?.saveData && !(typeof nav.deviceMemory === "number" && nav.deviceMemory < 2);
  if (resultado) {
    try {
      const teste = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
      if (!teste) resultado = false;
      else {
        const info = teste.getExtension("WEBGL_debug_renderer_info");
        const placa = info ? String(teste.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(placa)) resultado = false;
        teste.getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch {
      resultado = false;
    }
  }
  capacidadeVerificada = resultado;
  return resultado;
}

/** Espera a página ficar ociosa para montar a cena, sem disputar a tela com a primeira interação. */
function quandoOcioso(executar: () => void): () => void {
  const janela = window as Window & {
    requestIdleCallback?: (cb: () => void, op?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (janela.requestIdleCallback) {
    const id = janela.requestIdleCallback(executar, { timeout: 2500 });
    return () => janela.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(executar, 1200);
  return () => window.clearTimeout(id);
}

interface Props {
  tipo: Tipo;
  rotulo: string; // texto alternativo do modelo
  imagemEstatica: string; // usada sem WebGL ou com movimento reduzido
  className?: string;
  /** progresso 0..1 vindo do scroll (lido a cada quadro) */
  progresso?: { current: number };
  /** cena no topo da página: a imagem estática carrega com prioridade (é o maior elemento visível) */
  prioridade?: boolean;
}

/** Canvas 3D carregado sob demanda, pausado fora da tela, com imagem estática de reserva (RT-02, RT-05, CEN-012). */
export function Cena3D({ tipo, rotulo, imagemEstatica, className, progresso, prioridade = false }: Props) {
  const animar = useSyncExternalStore(observarMovimento, permiteMovimento, movimentoNoServidor);
  const imagem = (
    // eslint-disable-next-line @next/next/no-img-element -- imagem de reserva já otimizada, tamanho variável
    <img
      src={imagemEstatica}
      alt=""
      loading={prioridade ? "eager" : "lazy"}
      fetchPriority={prioridade ? "high" : "auto"}
      className="absolute inset-0 h-full w-full object-contain"
    />
  );
  return (
    <div role="img" aria-label={rotulo} className={className}>
      <div className="relative h-full w-full">
        {animar ? <ModeloAnimado key={tipo} tipo={tipo} progresso={progresso}>{imagem}</ModeloAnimado> : imagem}
      </div>
    </div>
  );
}

function ModeloAnimado({ tipo, progresso, children }: Pick<Props, "tipo" | "progresso"> & { children: React.ReactNode }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const canvas = tela.current;
    if (!canvas) return;
    let controle: ControleCena | null = null;
    let visivel = false;
    let cancelado = false;
    let solicitado = false;
    const toque = window.matchMedia("(pointer: coarse)").matches;
    const qualidade = !toque && window.innerWidth >= 1024 ? "alta" : "baixa";

    const aoMover = (e: PointerEvent) => {
      controle?.ponteiro((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const sincronizar = () => {
      if (cancelado || !visivel || document.hidden) {
        controle?.parar();
        window.removeEventListener("pointermove", aoMover);
        return;
      }
      if (controle) {
        controle.iniciar();
        if (!toque) window.addEventListener("pointermove", aoMover, { passive: true });
      } else if (!solicitado) {
        solicitado = true;
        CARREGAR[tipo]().then(({ montarCena }) => {
          if (cancelado) return;
          if (!visivel || document.hidden) {
            solicitado = false;
            return;
          }
          controle = montarCena(canvas, {
            qualidade,
            obterProgresso: () => progresso?.current ?? 0,
            aoPronto: () => setPronto(true),
          });
          sincronizar();
        }).catch(() => { /* WebGL indisponível: a imagem estática já está visível. */ });
      }
    };
    const observador = new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      sincronizar();
    });
    const aoPerderContexto = () => {
      cancelado = true;
      sincronizar();
      setPronto(false);
    };
    // A imagem estática já está na tela; o 3D entra depois, se o aparelho comportar.
    const cancelarEspera = quandoOcioso(() => {
      if (cancelado || !aparelhoComporta3D()) return;
      observador.observe(canvas);
    });
    canvas.addEventListener("webglcontextlost", aoPerderContexto);
    document.addEventListener("visibilitychange", sincronizar);

    return () => {
      cancelarEspera();
      cancelado = true;
      observador.disconnect();
      window.removeEventListener("pointermove", aoMover);
      document.removeEventListener("visibilitychange", sincronizar);
      canvas.removeEventListener("webglcontextlost", aoPerderContexto);
      controle?.descartar();
    };
  }, [tipo, progresso]);

  return (
    <>
      {!pronto && children}
      <canvas ref={tela} aria-hidden="true" className={`absolute inset-0 h-full w-full ${pronto ? "opacity-100" : "opacity-0"}`} />
    </>
  );
}
