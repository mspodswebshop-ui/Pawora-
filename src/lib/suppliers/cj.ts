import { products, getVariantById } from "./catalog-lookup";
import { kvGet, kvSet } from "@/lib/db";
import type { Order } from "@/lib/orders/types";
import type { SupplierAdapter, SupplierState, SupplierStatus } from "./types";

/**
 * CJdropshipping-koppeling (API v2).
 * Documentatie: https://developers.cjdropshipping.com/en/api/introduction.html
 *
 * Omgevingsvariabelen:
 *   CJ_API_KEY        – API-sleutel uit je CJ-account (My CJ → Authorization → API)
 *   CJ_AUTO_PAY       – "true": bestelling meteen betalen met je CJ-saldo (volledig automatisch)
 *                       anders: bestelling wordt aangemaakt en jij betaalt ze in CJ
 *   CJ_LOGISTIC_NAME  – optioneel, vaste verzendmethode (bv. "CJPacket Ordinary").
 *                       Leeg = automatisch de goedkoopste methode met levertijd ≤ 12 dagen.
 *   CJ_FROM_COUNTRY   – optioneel, land van verzending (standaard "CN")
 *
 * Producten koppelen: zet in src/data/products.ts bij elke variant de CJ variant-SKU
 * in `supplierSku` (bv. "CJJSBGBG01517-XS"). Het variant-id (vid) wordt automatisch opgezocht.
 */

const BASE = "https://developers.cjdropshipping.com/api2.0/v1";

interface CjToken {
  openId: number;
  accessToken: string;
  accessTokenExpiryDate: string;
  refreshToken: string;
  refreshTokenExpiryDate: string;
}

interface CjResponse<T> {
  code: number;
  result: boolean;
  message: string;
  data: T;
  requestId?: string;
}

export class CjError extends Error {
  constructor(message: string, readonly code?: number) {
    super(message);
  }
}

const DAY = 24 * 60 * 60 * 1000;

async function fetchToken(path: string, body: unknown): Promise<CjToken> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json()) as CjResponse<CjToken>;
  if (!json.result || !json.data?.accessToken) throw new CjError(`CJ-login mislukt: ${json.message}`, json.code);
  return json.data;
}

/** Geeft een geldig access token; vraagt of vernieuwt het indien nodig (token leeft 180 dagen). */
export async function getCjToken(): Promise<CjToken> {
  const apiKey = process.env.CJ_API_KEY;
  if (!apiKey) throw new CjError("CJ_API_KEY ontbreekt");
  const cached = await kvGet<CjToken>("cj_token");
  const now = Date.now();
  if (cached && Date.parse(cached.accessTokenExpiryDate) - now > DAY) return cached;

  let token: CjToken;
  if (cached && Date.parse(cached.refreshTokenExpiryDate) - now > DAY) {
    try {
      token = { ...(await fetchToken("/authentication/refreshAccessToken", { refreshToken: cached.refreshToken })), openId: cached.openId };
    } catch {
      token = await fetchToken("/authentication/getAccessToken", { apiKey });
    }
  } else {
    token = await fetchToken("/authentication/getAccessToken", { apiKey });
  }
  await kvSet("cj_token", token);
  return token;
}

async function cj<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const { accessToken } = await getCjToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "CJ-Access-Token": accessToken, "Content-Type": "application/json", platformToken: "" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as CjResponse<T> | null;
  if (!json) throw new CjError(`CJ antwoordde niet correct (${res.status})`);
  if (!json.result) throw new CjError(`CJ: ${json.message}`, json.code);
  return json.data;
}

/* ---------- producten ---------- */

interface CjVariant {
  vid: string;
  pid: string;
  variantSku: string;
  variantNameEn?: string | null;
  variantKey?: string | null;
  variantSellPrice?: number;
}

/** Zoekt een CJ-variant op via de variant-SKU (resultaat wordt bewaard). */
export async function lookupCjVariant(variantSku: string): Promise<CjVariant | null> {
  const cacheKey = `cj_variant:${variantSku}`;
  const cached = await kvGet<CjVariant>(cacheKey);
  if (cached) return cached;
  const data = await cj<CjVariant[]>("GET", `/product/variant/query?variantSku=${encodeURIComponent(variantSku)}`);
  const match = data?.find((v) => v.variantSku === variantSku) ?? data?.[0] ?? null;
  if (match) await kvSet(cacheKey, match);
  return match;
}

async function resolveVid(productId: string, variantId: string, sku?: string): Promise<string> {
  const variant = getVariantById(productId, variantId);
  if (variant?.cjVid) return variant.cjVid;
  const variantSku = sku ?? variant?.supplierSku;
  if (!variantSku) throw new CjError(`Geen CJ-SKU ingesteld voor ${productId} / ${variantId}`);
  const found = await lookupCjVariant(variantSku);
  if (!found) throw new CjError(`CJ-variant ${variantSku} niet gevonden`);
  return found.vid;
}

/* ---------- verzending ---------- */

interface CjFreight {
  logisticName: string;
  logisticPrice: number;
  logisticAging: string;
}

async function chooseLogistic(country: string, items: { vid: string; quantity: number }[]): Promise<string> {
  if (process.env.CJ_LOGISTIC_NAME) return process.env.CJ_LOGISTIC_NAME;
  const options = await cj<CjFreight[]>("POST", "/logistic/freightCalculate", {
    startCountryCode: process.env.CJ_FROM_COUNTRY ?? "CN",
    endCountryCode: country,
    products: items,
  });
  if (!options?.length) throw new CjError(`Geen verzendmethode van CJ naar ${country}`);
  const maxDays = (a: string) => Number(String(a).split("-").pop()) || 99;
  const fast = options.filter((o) => maxDays(o.logisticAging) <= 12);
  const pool = fast.length ? fast : options;
  return pool.sort((a, b) => a.logisticPrice - b.logisticPrice)[0].logisticName;
}

/* ---------- adres ---------- */

const BE_PROVINCES: [number, number, string][] = [
  [1000, 1299, "Brussel"],
  [1300, 1499, "Waals-Brabant"],
  [1500, 1999, "Vlaams-Brabant"],
  [2000, 2999, "Antwerpen"],
  [3000, 3499, "Vlaams-Brabant"],
  [3500, 3999, "Limburg"],
  [4000, 4999, "Luik"],
  [5000, 5999, "Namen"],
  [6000, 6599, "Henegouwen"],
  [6600, 6999, "Luxemburg"],
  [7000, 7999, "Henegouwen"],
  [8000, 8999, "West-Vlaanderen"],
  [9000, 9999, "Oost-Vlaanderen"],
];

function province(country: "BE" | "NL", postalCode: string, city: string): string {
  if (country === "BE") {
    const n = Number(postalCode.replace(/\D/g, "").slice(0, 4));
    return BE_PROVINCES.find(([a, b]) => n >= a && n <= b)?.[2] ?? city;
  }
  return city;
}

/* ---------- statussen ---------- */

function mapState(cjStatus: string): SupplierState {
  switch (cjStatus) {
    case "SHIPPED":
      return "shipped";
    case "DELIVERED":
      return "delivered";
    case "CANCELLED":
      return "cancelled";
    default:
      return "processing";
  }
}

export function trackingUrlFor(code: string, given?: string | null): string {
  return given || `https://t.17track.net/nl#nums=${encodeURIComponent(code)}`;
}

/* ---------- adapter ---------- */

export const cjSupplier: SupplierAdapter = {
  id: "cj",
  automatic: true,
  async fetchProducts() {
    return products;
  },

  async placeOrder(order: Order) {
    const c = order.customer;
    const items = await Promise.all(
      order.lines.map(async (l) => ({
        vid: await resolveVid(l.productId, l.variantId, l.supplierSku),
        quantity: l.quantity,
        storeLineItemId: `${order.id}-${l.variantId}`,
      })),
    );
    const logisticName = await chooseLogistic(c.country, items);
    const autoPay = process.env.CJ_AUTO_PAY === "true";
    const houseNumber = c.street.match(/(\d+[a-zA-Z]?(?:\s*(?:bus|\/)\s*\S+)?)\s*$/)?.[1];

    const data = await cj<{ orderId?: string; orderStatus?: string; interceptOrderReasons?: { message: string }[] }>(
      "POST",
      "/shopping/order/createOrderV2",
      {
        orderNumber: order.id,
        shippingZip: c.postalCode,
        shippingCountryCode: c.country,
        shippingCountry: c.country === "BE" ? "Belgium" : "Netherlands",
        shippingProvince: province(c.country, c.postalCode, c.city),
        shippingCity: c.city,
        shippingPhone: c.phone ?? "",
        shippingCustomerName: `${c.firstName} ${c.lastName}`,
        shippingAddress: c.street,
        houseNumber,
        email: c.email,
        payType: autoPay ? 2 : 3,
        logisticName,
        fromCountryCode: process.env.CJ_FROM_COUNTRY ?? "CN",
        platform: "Api",
        products: items,
      },
    );
    if (!data?.orderId) {
      const reason = data?.interceptOrderReasons?.map((r) => r.message).join("; ");
      throw new CjError(`CJ gaf geen order-id terug${reason ? `: ${reason}` : ""}`);
    }
    return { supplierOrderId: data.orderId, raw: data.orderStatus };
  },

  async getStatus(supplierOrderId: string): Promise<SupplierStatus | null> {
    const d = await cj<{ orderStatus: string; trackNumber?: string | null; logisticName?: string | null; trackingProvider?: string | null }>(
      "GET",
      `/shopping/order/getOrderDetail?orderId=${encodeURIComponent(supplierOrderId)}`,
    );
    if (!d) return null;
    return {
      state: mapState(d.orderStatus),
      raw: d.orderStatus,
      carrier: d.trackingProvider || d.logisticName || undefined,
      trackingCode: d.trackNumber || undefined,
      trackingUrl: d.trackNumber ? trackingUrlFor(d.trackNumber) : undefined,
    };
  },
};

export { mapState as mapCjState };

/* ---------- beheerfuncties ---------- */

export async function getCjBalance(): Promise<number> {
  const d = await cj<{ amount: number }>("GET", "/shopping/pay/getBalance");
  return d.amount;
}

/** Registreert de webhook-URL voor order- en verzendupdates bij CJ. */
export async function registerCjWebhooks(url: string): Promise<void> {
  const on = { type: "ENABLE", callbackUrls: [url] };
  const off = { type: "CANCEL", callbackUrls: [url] };
  await cj("POST", "/webhook/set", { product: off, stock: off, order: on, logistics: on });
}
