import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, after } from "next/server";
import { applySupplierStatus } from "@/lib/fulfillment";
import { getOrder, getOrderBySupplierOrderId } from "@/lib/orders";
import { getCjToken, mapCjState, trackingUrlFor } from "@/lib/suppliers/cj";

/**
 * Webhook van CJdropshipping (order- en verzendupdates).
 * Registreren gebeurt via /beheer → "CJ-webhook registreren".
 *
 * Beveiliging: CJ ondertekent elke melding met HMAC-SHA256 (Base64) van de ruwe body,
 * met je openId als sleutel, in de header "sign".
 * CJ verwacht binnen 3 seconden een 200-antwoord en probeert niet opnieuw;
 * gemiste meldingen worden opgevangen door de synchronisatie in /beheer en op de statuspagina.
 */

const OK = { code: 200, result: "success", message: "ok" };

function validSignature(body: string, sign: string | null, openId: number | string): boolean {
  if (!sign) return false;
  const expected = Buffer.from(createHmac("sha256", String(openId)).update(body, "utf8").digest("base64"));
  const given = Buffer.from(sign);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

interface OrderParams {
  cjOrderId?: string;
  orderNumber?: string;
  orderNum?: string;
  orderStatus?: string;
  logisticName?: string | null;
  trackNumber?: string | null;
  trackingUrl?: string | null;
  trackingProvider?: string | null;
}

interface LogisticParams {
  orderId?: string;
  storeOrderNumbers?: string[];
  logisticName?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  trackingProvider?: string | null;
  trackingStatus?: number;
}

export async function POST(request: Request) {
  const body = await request.text();
  let openId: number | string;
  try {
    openId = process.env.CJ_OPEN_ID ?? (await getCjToken()).openId;
  } catch {
    return NextResponse.json({ ...OK, message: "not configured" }, { status: 503 });
  }
  if (!validSignature(body, request.headers.get("sign"), openId)) {
    return NextResponse.json({ code: 401, result: "fail", message: "invalid signature" }, { status: 401 });
  }

  let msg: { type?: string; params?: unknown };
  try {
    msg = JSON.parse(body);
  } catch {
    return NextResponse.json(OK);
  }

  after(async () => {
    try {
      if (msg.type === "ORDER") {
        const p = msg.params as OrderParams;
        const order = (p.orderNumber && (await getOrder(p.orderNumber))) || (p.cjOrderId && (await getOrderBySupplierOrderId(p.cjOrderId)));
        if (!order || !p.orderStatus) return;
        await applySupplierStatus(order.id, {
          state: mapCjState(p.orderStatus),
          raw: p.orderStatus,
          carrier: p.trackingProvider || p.logisticName || undefined,
          trackingCode: p.trackNumber || undefined,
          trackingUrl: p.trackNumber ? trackingUrlFor(p.trackNumber, p.trackingUrl) : undefined,
        });
      } else if (msg.type === "LOGISTIC") {
        const p = msg.params as LogisticParams;
        const byNumber = p.storeOrderNumbers?.length ? await getOrder(p.storeOrderNumbers[0]) : undefined;
        const order = byNumber || (p.orderId ? await getOrderBySupplierOrderId(p.orderId) : undefined);
        if (!order || !p.trackingNumber) return;
        const delivered = p.trackingStatus === 12;
        await applySupplierStatus(order.id, {
          state: delivered ? "delivered" : "shipped",
          raw: delivered ? "DELIVERED" : `TRACKING_${p.trackingStatus ?? 0}`,
          carrier: p.trackingProvider || p.logisticName || undefined,
          trackingCode: p.trackingNumber,
          trackingUrl: trackingUrlFor(p.trackingNumber, p.trackingUrl),
        });
      }
    } catch (err) {
      console.error("[webhook:cj] verwerken mislukt", err);
    }
  });

  return NextResponse.json(OK);
}
