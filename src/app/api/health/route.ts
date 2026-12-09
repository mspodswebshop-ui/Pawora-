import { NextResponse, after, connection } from "next/server";
import { syncIfStale } from "@/lib/fulfillment";
import { listOpenSupplierOrders } from "@/lib/orders";

/**
 * Wekadres voor een gratis uptime-dienst (bv. cron-job.org of UptimeRobot).
 * Elke 10 minuten aanroepen houdt de gratis Render-server wakker, zodat
 * klanten en CJ-webhooks niet hoeven te wachten.
 * Tegelijk worden openstaande bestellingen bij de leverancier gecontroleerd
 * (maximaal één keer per 30 minuten per bestelling) als vangnet voor gemiste webhooks.
 */
export async function GET() {
  await connection(); // altijd per aanvraag uitvoeren, nooit vooraf opbouwen
  after(async () => {
    try {
      for (const order of await listOpenSupplierOrders()) await syncIfStale(order);
    } catch (err) {
      console.error("[health] synchroniseren mislukt", err);
    }
  });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
