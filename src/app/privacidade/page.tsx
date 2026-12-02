import type { Metadata } from "next";
import { empresa } from "@/lib/conteudo";
import { ACADEMY_URL } from "@/lib/cursos/academy";
import { linkWhatsApp, WHATSAPP_EXIBICAO } from "@/lib/whatsapp";

// Vale para o site institucional. A compra de cursos segue a política da Brimajor Academy.
// Atualize esta página antes de adicionar analytics, pixel de anúncios ou formulário que envie dados ao servidor.

const titulo = "Privacidade";
const descricao = "Como o site da Brimajor trata dados de quem visita as páginas e entra em contato.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  alternates: { canonical: "/privacidade" },
  openGraph: { title: titulo, description: descricao, url: "/privacidade" },
};

const secoes = [
  {
    titulo: "O que este site não faz",
    texto: "Não há cadastro, login nem formulário que envie dados ao nosso servidor.",
  },
  {
    titulo: "Cookies de medição, somente se você aceitar",
    texto: "Com a sua permissão no aviso de cookies, o Google Analytics e o pixel da Meta (Facebook e Instagram) registram as páginas visitadas, a origem da visita (por exemplo, um anúncio), o tipo de aparelho e navegador, a localização aproximada e cliques para o WhatsApp. Usamos isso para entender o uso do site e medir nossos anúncios, com base no seu consentimento (art. 7º, I, da LGPD). Google e Meta têm políticas de privacidade próprias e tratam esses dados também fora do Brasil. Você pode mudar a escolha a qualquer momento em “Preferências de cookies”, no rodapé; ao recusar, a medição para e os cookies dessas ferramentas são apagados do seu navegador.",
  },
  {
    titulo: "Formulário de contato e WhatsApp",
    texto: "O formulário monta a mensagem no seu navegador e abre o WhatsApp. Só recebemos o que você decidir enviar por lá. A conversa passa a seguir também a política de privacidade do WhatsApp (Meta).",
  },
  {
    titulo: "Dados técnicos de acesso",
    texto: "A hospedagem (Render) registra dados técnicos das visitas, como endereço IP, data, hora e páginas acessadas, para segurança e funcionamento do site e em cumprimento ao art. 15 do Marco Civil da Internet (Lei 12.965/2014). Esses registros ficam com a hospedagem pelo prazo que ela define.",
  },
  {
    titulo: "Preferências no navegador",
    texto: "O site guarda no próprio navegador, durante a sessão, se a animação de abertura já foi exibida. Essa informação não é enviada a nenhum servidor.",
  },
  {
    titulo: "Seus direitos",
    texto: "Você pode pedir confirmação, acesso, correção ou eliminação dos seus dados pessoais, nos termos do art. 18 da Lei Geral de Proteção de Dados (Lei 13.709/2018), pelo WhatsApp abaixo.",
  },
];

export default function PaginaPrivacidade() {
  return (
    <section aria-labelledby="titulo-privacidade" className="pb-24 pt-32 md:pb-32 md:pt-40">
      <div className="container-site max-w-3xl">
        <p className="rotulo-secao"><span className="pad" />Documentos</p>
        <h1 id="titulo-privacidade" className="mt-6 font-display text-4xl font-semibold tracking-tight">
          Privacidade
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-suave">
          O site institucional da Brimajor é mantido pela {empresa.razao}, CNPJ {empresa.cnpj}, com sede em {empresa.cidade}.
        </p>
        <p className="mt-2 font-mono text-sm text-apagado">Atualizado em 1º de dezembro de 2026</p>

        <div className="mt-12 space-y-10">
          {secoes.map((secao) => (
            <div key={secao.titulo}>
              <h2 className="font-display text-xl font-semibold">{secao.titulo}</h2>
              <p className="mt-3 max-w-leitura leading-relaxed text-suave">{secao.texto}</p>
            </div>
          ))}
          <div>
            <h2 className="font-display text-xl font-semibold">Compra de cursos</h2>
            <p className="mt-3 max-w-leitura leading-relaxed text-suave">
              A matrícula, o pagamento e o acesso aos módulos acontecem na Brimajor Academy, que tem{" "}
              <a href={new URL("privacidade", ACADEMY_URL).href} className="text-neon underline underline-offset-4 hover:text-white">política de privacidade</a>,{" "}
              <a href={new URL("termos", ACADEMY_URL).href} className="text-neon underline underline-offset-4 hover:text-white">termos de uso</a> e{" "}
              <a href={new URL("reembolso", ACADEMY_URL).href} className="text-neon underline underline-offset-4 hover:text-white">política de reembolso</a> próprios.
            </p>
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold">Contato</h2>
            <p className="mt-3 max-w-leitura leading-relaxed text-suave">
              WhatsApp{" "}
              <a href={linkWhatsApp("Olá, Brimajor! Tenho uma dúvida sobre privacidade.")} target="_blank" rel="noopener noreferrer" className="text-whatsapp underline underline-offset-4">
                {WHATSAPP_EXIBICAO}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
