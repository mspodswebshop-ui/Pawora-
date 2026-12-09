"use server";

import { redirect } from "next/navigation";
import { site } from "@/config/site";
import { isAdmin, login, logout } from "@/lib/admin-auth";
import { applySupplierStatus, forwardToSupplier, handlePaid, syncWithSupplier } from "@/lib/fulfillment";
import { getOrder, listOpenSupplierOrders, updateOrder } from "@/lib/orders";
import { isTestMode } from "@/lib/payments";
import { registerCjWebhooks } from "@/lib/suppliers/cj";

const back = (msg: string) => redirect(`/beheer?msg=${encodeURIComponent(msg)}`);

async function guard() {
  if (!(await isAdmin())) redirect("/beheer");
}

export async function loginAction(formData: FormData) {
  const ok = await login(String(formData.get("password") ?? ""));
  redirect(ok ? "/beheer" : "/beheer?fout=1");
}

export async function logoutAction() {
  await logout();
  redirect("/beheer");
}

export async function retryForwardAction(formData: FormData) {
  await guard();
  const id = String(formData.get("id"));
  const res = await forwardToSupplier(id);
  back(res.ok ? `${id} is doorgestuurd naar de leverancier.` : `${id}: ${res.error}`);
}

export async function syncOrderAction(formData: FormData) {
  await guard();
  const id = String(formData.get("id"));
  const o = await syncWithSupplier(id);
  back(`${id} gesynchroniseerd (status: ${o?.status ?? "onbekend"}).`);
}

export async function syncAllAction() {
  await guard();
  const open = await listOpenSupplierOrders();
  for (const o of open) await syncWithSupplier(o.id);
  back(`${open.length} openstaande bestelling(en) gesynchroniseerd.`);
}

/** Handmatig verzonden markeren (voor bestellingen die niet via CJ lopen). */
export async function markShippedAction(formData: FormData) {
  await guard();
  const id = String(formData.get("id"));
  const carrier = String(formData.get("carrier") ?? "").trim() || "Vervoerder";
  const code = String(formData.get("code") ?? "").trim();
  if (!code) back("Vul een trackingcode in.");
  const order = await getOrder(id);
  if (order?.status === "paid") await updateOrder(id, { status: "sent_to_supplier" });
  await applySupplierStatus(id, {
    state: "shipped",
    raw: "MANUAL_SHIPPED",
    carrier,
    trackingCode: code,
    trackingUrl: `https://t.17track.net/nl#nums=${encodeURIComponent(code)}`,
  });
  back(`${id} gemarkeerd als verzonden; de klant krijgt de track & trace-mail.`);
}

export async function markDeliveredAction(formData: FormData) {
  await guard();
  const id = String(formData.get("id"));
  const order = await getOrder(id);
  if (!order?.shipment) back("Markeer de bestelling eerst als verzonden.");
  await applySupplierStatus(id, { state: "delivered", raw: "MANUAL_DELIVERED", ...order!.shipment! });
  back(`${id} gemarkeerd als bezorgd.`);
}

/** Alleen in testmodus: een testbestelling als betaald markeren om de hele flow te testen. */
export async function markPaidTestAction(formData: FormData) {
  await guard();
  if (!isTestMode()) back("Alleen beschikbaar in testmodus.");
  const id = String(formData.get("id"));
  await handlePaid(id);
  back(`${id} als betaald gemarkeerd (test).`);
}

export async function registerWebhookAction() {
  await guard();
  const url = `${site.url.replace(/\/$/, "")}/api/webhooks/cj`;
  let msg: string;
  try {
    await registerCjWebhooks(url);
    msg = `CJ-webhook geregistreerd: ${url}`;
  } catch (err) {
    msg = `Webhook registreren mislukt: ${err instanceof Error ? err.message : err}`;
  }
  back(msg);
}
