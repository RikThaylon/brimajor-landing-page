// Consentimento de cookies e eventos de medição. Nenhum evento sai do navegador sem "Aceitar".

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const CONSENT_KEY = "brimajor-consentimento";
export const CONSENT_EVENT = "brimajor:consentimento";
export const OPEN_CONSENT_EVENT = "brimajor:abrir-consentimento";

export type Consent = "aceito" | "recusado";

export function readConsent(): Consent | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "aceito" || value === "recusado" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: Consent) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Sem armazenamento (aba anônima restrita): vale só para esta página.
  }
  if (value === "recusado") revokeTracking();
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: value }));
}

export function openConsent() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Ao recusar depois de aceitar: desliga as ferramentas nesta página e apaga os cookies delas. */
function revokeTracking() {
  window.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.fbq?.("consent", "revoke");
  const host = window.location.hostname;
  for (const name of document.cookie.split(";").map((part) => part.split("=")[0].trim())) {
    if (/^(_ga|_gid|_gcl_|_fbp|_fbc)/.test(name)) {
      for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      }
    }
  }
}

function allowed() {
  return typeof window !== "undefined" && readConsent() === "aceito";
}

/** Os scripts carregam depois da página: espera até ~5 s por eles antes de desistir do evento. */
function whenLoaded(send: () => boolean, attempts = 20) {
  if (send() || attempts <= 0) return;
  window.setTimeout(() => whenLoaded(send, attempts - 1), 250);
}

function ga(name: string, params: Record<string, unknown>) {
  if (!allowed()) return;
  whenLoaded(() => {
    if (!window.gtag) return false;
    window.gtag("event", name, params);
    return true;
  });
}

function meta(name: string, params?: Record<string, unknown>, eventId?: string) {
  if (!allowed()) return;
  whenLoaded(() => {
    if (!window.fbq) return false;
    window.fbq("track", name, params ?? {}, eventId ? { eventID: eventId } : undefined);
    return true;
  });
}

export type TrackedItem = { id: string; name: string; value: number; currency: string };

function gaItems(item: TrackedItem) {
  return [{ item_id: item.id, item_name: item.name, price: item.value, quantity: 1 }];
}

function metaContent(item: TrackedItem) {
  return { content_ids: [item.id], content_name: item.name, content_type: "product", value: item.value, currency: item.currency };
}

export function trackViewItem(item: TrackedItem) {
  ga("view_item", { currency: item.currency, value: item.value, items: gaItems(item) });
  meta("ViewContent", metaContent(item));
}

export function trackBeginCheckout(item: TrackedItem) {
  ga("begin_checkout", { currency: item.currency, value: item.value, items: gaItems(item) });
  meta("InitiateCheckout", { ...metaContent(item), num_items: 1 });
}

export function trackLead(method: string) {
  ga("generate_lead", { method });
  meta("Contact", { method });
}

const SENT_KEY = "brimajor-compras-medidas";

/** Compra aprovada, uma vez por pedido (o ID do pedido também deduplica no Google e na Meta). */
export function trackPurchase(item: TrackedItem, orderId: string) {
  if (!allowed()) return;
  let sent: string[] = [];
  try {
    sent = JSON.parse(window.localStorage.getItem(SENT_KEY) ?? "[]") as string[];
  } catch {
    sent = [];
  }
  if (sent.includes(orderId)) return;
  ga("purchase", { transaction_id: orderId, currency: item.currency, value: item.value, items: gaItems(item) });
  meta("Purchase", metaContent(item), orderId);
  try {
    window.localStorage.setItem(SENT_KEY, JSON.stringify([...sent, orderId].slice(-50)));
  } catch {
    // O transaction_id ainda evita contagem dobrada no Google Analytics.
  }
}
