/**
 * E-mailsjablonen voor bestellingen.
 *
 * Elke functie geeft { subject, html, text } terug. De HTML gebruikt tabellen
 * en inline stijlen zodat ze goed toont in Gmail, Outlook en Apple Mail.
 *
 * Statusmails voor de klant:
 *   1. orderConfirmationEmail – betaling gelukt, bestelling bevestigd
 *   2. orderProcessingEmail   – bestelling doorgegeven aan het magazijn
 *   3. orderShippedEmail      – pakket verzonden, met track & trace
 *   4. orderDeliveredEmail    – pakket bezorgd
 * Melding voor de winkel:
 *   - newOrderNotificationEmail – alles om de bestelling bij de leverancier te plaatsen
 */
import { shipping, site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { getProductByIdSync } from "@/lib/catalog";
import { orderStatusUrl } from "@/lib/orders/link";
import type { Order, Shipment } from "@/lib/orders/types";

export interface Email {
  subject: string;
  html: string;
  text: string;
}

const NAVY = "#172B3A";
const CREAM = "#F5F0E8";
const MUTED = "#5d6b76";
const LINE = "#e4dccf";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const countryName = (c: "BE" | "NL") => (c === "BE" ? "België" : "Nederland");
const abs = (path: string) => (path.startsWith("http") ? path : `${site.url.replace(/\/$/, "")}${path}`);
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function lineImage(productId: string, variantId: string): string | undefined {
  const p = getProductByIdSync(productId);
  if (!p) return undefined;
  const v = p.variants.find((x) => x.id === variantId);
  return abs(p.images[v?.imageIndex ?? 0]?.src ?? p.images[0].src);
}

/* ---------- bouwstenen ---------- */

const paw = () => `<img src="${abs("/email/paw.png")}" width="22" height="22" alt="" style="display:inline-block;vertical-align:-3px;border:0;">`;

function layout({ preheader, body }: { preheader: string; body: string }): string {
  return `<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(site.name)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
    <tr><td align="center" style="padding:8px 0 28px;font-family:${SERIF};font-size:22px;letter-spacing:5px;color:${NAVY};font-weight:bold;">
      ${paw()}&nbsp;${esc(site.name)}
    </td></tr>
    <tr><td style="background:#ffffff;border-radius:20px;padding:40px 32px;font-family:${SANS};color:${NAVY};">
      ${body}
    </td></tr>
    <tr><td align="center" style="padding:28px 16px 8px;font-family:${SANS};font-size:12px;line-height:1.6;color:${MUTED};">
      Vragen over je bestelling? Antwoord gewoon op deze e-mail of schrijf naar
      <a href="mailto:${site.contact.email}" style="color:${NAVY};">${site.contact.email}</a>.<br>
      ${esc(site.name)} · Levering in België en Nederland · <a href="${abs("/retourbeleid")}" style="color:${MUTED};">Retourbeleid</a>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

function heading(eyebrow: string, title: string, intro: string): string {
  return `<p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};font-weight:bold;">${esc(eyebrow)}</p>
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:30px;line-height:1.15;font-weight:normal;color:${NAVY};">${esc(title)}</h1>
<p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:${NAVY};">${intro}</p>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 28px;"><tr>
<td style="background:${NAVY};border-radius:999px;"><a href="${href}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:15px;font-weight:bold;color:${CREAM};text-decoration:none;">${esc(label)}</a></td>
</tr></table>`;
}

/** Tijdlijn met de vier stappen; `step` is de huidige stap (1-4). */
function timeline(step: 1 | 2 | 3 | 4): string {
  const steps = ["Bevestigd", "In behandeling", "Verzonden", "Bezorgd"];
  const cells = steps
    .map((label, i) => {
      const done = i + 1 <= step;
      const dot = done
        ? `<div style="width:26px;height:26px;line-height:26px;border-radius:50%;background:${NAVY};color:${CREAM};font-size:13px;font-weight:bold;margin:0 auto;">&#10003;</div>`
        : `<div style="width:24px;height:24px;line-height:24px;border-radius:50%;border:1px solid ${LINE};color:${MUTED};font-size:12px;margin:0 auto;">${i + 1}</div>`;
      return `<td width="25%" align="center" valign="top" style="padding:0 2px;">${dot}
<div style="margin-top:8px;font-size:12px;line-height:1.3;color:${done ? NAVY : MUTED};font-weight:${i + 1 === step ? "bold" : "normal"};">${label}</div></td>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 32px;background:${CREAM};border-radius:14px;"><tr><td style="padding:18px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cells}</tr></table></td></tr></table>`;
}

function itemsTable(order: Order, withImages = true): string {
  const rows = order.lines
    .map((l) => {
      const img = withImages ? lineImage(l.productId, l.variantId) : undefined;
      return `<tr>
${img ? `<td width="72" valign="top" style="padding:14px 14px 14px 0;border-bottom:1px solid ${LINE};"><img src="${img}" width="64" height="64" alt="" style="display:block;border-radius:12px;object-fit:cover;"></td>` : ""}
<td valign="top" style="padding:14px 0;border-bottom:1px solid ${LINE};font-size:15px;line-height:1.4;">
  <strong style="font-family:${SERIF};font-weight:normal;font-size:17px;">${esc(l.name)}</strong><br>
  <span style="color:${MUTED};font-size:13px;">${l.variant ? `${esc(l.variant)} · ` : ""}Aantal: ${l.quantity}</span>
</td>
<td valign="top" align="right" style="padding:14px 0;border-bottom:1px solid ${LINE};font-size:15px;white-space:nowrap;">${formatPrice(l.unitPrice * l.quantity)}</td>
</tr>`;
    })
    .join("");
  const span = withImages ? 2 : 1;
  const sum = (label: string, value: string, strong = false) =>
    `<tr><td colspan="${span}" style="padding:${strong ? "14px" : "6px"} 0 0;font-size:${strong ? 17 : 14}px;${strong ? "font-weight:bold;" : `color:${MUTED};`}">${label}</td>
<td align="right" style="padding:${strong ? "14px" : "6px"} 0 0;font-size:${strong ? 17 : 14}px;${strong ? "font-weight:bold;" : ""}white-space:nowrap;">${value}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
${rows}
${sum("Subtotaal", formatPrice(order.subtotal))}
${sum("Verzending", order.shipping === 0 ? "Gratis" : formatPrice(order.shipping))}
${sum("Totaal (incl. btw)", formatPrice(order.total), true)}
</table>`;
}

function addressBlock(order: Order): string {
  const c = order.customer;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;"><tr>
<td valign="top" width="50%" style="padding-right:12px;font-size:14px;line-height:1.6;">
  <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;margin-bottom:6px;">Leveradres</div>
  ${esc(c.firstName)} ${esc(c.lastName)}<br>${esc(c.street)}<br>${esc(c.postalCode)} ${esc(c.city)}<br>${countryName(c.country)}
</td>
<td valign="top" width="50%" style="font-size:14px;line-height:1.6;">
  <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;margin-bottom:6px;">Bestelling</div>
  ${esc(order.id)}<br>${new Date(order.createdAt).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" })}
</td></tr></table>`;
}

function note(html: string): string {
  return `<p style="margin:0;padding:16px 18px;background:${CREAM};border-radius:12px;font-size:14px;line-height:1.6;color:${NAVY};">${html}</p>`;
}

function textItems(order: Order): string {
  return [
    ...order.lines.map((l) => `- ${l.name}${l.variant ? ` (${l.variant})` : ""} x${l.quantity}: ${formatPrice(l.unitPrice * l.quantity)}`),
    `Verzending: ${order.shipping === 0 ? "Gratis" : formatPrice(order.shipping)}`,
    `Totaal: ${formatPrice(order.total)}`,
  ].join("\n");
}

/* ---------- klantmails ---------- */

export function orderConfirmationEmail(order: Order): Email {
  const name = order.customer.firstName;
  const body =
    heading(
      "Bestelling bevestigd",
      `Bedankt, ${name}!`,
      `We hebben je betaling goed ontvangen. Je bestelling <strong>${esc(order.id)}</strong> is bevestigd. We laten je per e-mail weten zodra er iets verandert.`,
    ) +
    timeline(1) +
    button(orderStatusUrl(order.id), "Volg je bestelling") +
    itemsTable(order) +
    addressBlock(order) +
    note(
      `<strong>Wat gebeurt er nu?</strong><br>We geven je bestelling door aan ons magazijn. De verwachte levertijd is <strong>${shipping.deliveryEstimate}</strong>. Bestel je meerdere producten, dan kunnen ze in aparte pakketten aankomen. Zodra je pakket onderweg is, krijg je een e-mail met je track &amp; trace-code.`,
    );
  return {
    subject: `Bedankt voor je bestelling ${order.id}`,
    html: layout({ preheader: `Je bestelling ${order.id} is bevestigd. Verwachte levertijd: ${shipping.deliveryEstimate}.`, body }),
    text: `Bedankt, ${name}!\n\nJe bestelling ${order.id} is bevestigd.\n\n${textItems(order)}\n\nVerwachte levertijd: ${shipping.deliveryEstimate}. Je krijgt een e-mail met track & trace zodra je pakket onderweg is.\n\nVragen? ${site.contact.email}`,
  };
}

export function orderProcessingEmail(order: Order): Email {
  const name = order.customer.firstName;
  const body =
    heading(
      "In behandeling",
      "We maken je bestelling klaar",
      `Goed nieuws, ${esc(name)}: je bestelling <strong>${esc(order.id)}</strong> is doorgegeven aan ons magazijn en wordt klaargemaakt voor verzending.`,
    ) +
    timeline(2) +
    button(orderStatusUrl(order.id), "Volg je bestelling") +
    itemsTable(order) +
    note(`Je ontvangt een nieuwe e-mail met je track &amp; trace-code zodra het pakket vertrekt. De verwachte levertijd blijft <strong>${shipping.deliveryEstimate}</strong> na je bestelling.`);
  return {
    subject: `Je bestelling ${order.id} wordt klaargemaakt`,
    html: layout({ preheader: "Je bestelling is doorgegeven aan ons magazijn.", body }),
    text: `Hoi ${name},\n\nJe bestelling ${order.id} wordt klaargemaakt voor verzending. Je krijgt een e-mail met track & trace zodra het pakket vertrekt.\n\n${textItems(order)}`,
  };
}

export function orderShippedEmail(order: Order, shipment: Shipment): Email {
  const name = order.customer.firstName;
  const body =
    heading(
      "Verzonden",
      "Je pakket is onderweg!",
      `Hoi ${esc(name)}, je bestelling <strong>${esc(order.id)}</strong> is verzonden met <strong>${esc(shipment.carrier)}</strong>. Via de knop hieronder volg je precies waar je pakket is.`,
    ) +
    timeline(3) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid ${LINE};border-radius:14px;"><tr><td style="padding:18px 20px;font-size:14px;line-height:1.6;">
<span style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;">Track &amp; trace</span><br>
<span style="font-size:18px;font-family:${SERIF};">${esc(shipment.trackingCode)}</span><br>
<span style="color:${MUTED};">Vervoerder: ${esc(shipment.carrier)}</span></td></tr></table>` +
    button(shipment.trackingUrl, "Volg je pakket") +
    itemsTable(order) +
    addressBlock(order) +
    note("Het kan een dag duren voordat de vervoerder de eerste scan toont. Bestelde je meerdere producten? Dan kan een deel apart verzonden worden; je krijgt dan per pakket een e-mail.");
  return {
    subject: `Je bestelling ${order.id} is onderweg`,
    html: layout({ preheader: `Track & trace: ${shipment.trackingCode} (${shipment.carrier})`, body }),
    text: `Hoi ${name},\n\nJe bestelling ${order.id} is onderweg met ${shipment.carrier}.\nTrack & trace: ${shipment.trackingCode}\nVolg je pakket: ${shipment.trackingUrl}\n\n${textItems(order)}`,
  };
}

export function orderDeliveredEmail(order: Order): Email {
  const name = order.customer.firstName;
  const body =
    heading(
      "Bezorgd",
      "Je pakket is aangekomen",
      `Hoi ${esc(name)}, volgens de vervoerder is je bestelling <strong>${esc(order.id)}</strong> bezorgd. We hopen dat je hond er veel plezier aan heeft!`,
    ) +
    timeline(4) +
    button(orderStatusUrl(order.id), "Bekijk je bestelling") +
    itemsTable(order) +
    note(
      `Niet ontvangen of is er iets mis? Laat het ons binnen 48 uur weten, dan zoeken we het samen uit. Je hebt <strong>${shipping.returnDays} dagen bedenktijd</strong>; lees ons <a href="${abs("/retourbeleid")}" style="color:${NAVY};">retourbeleid</a>.`,
    );
  return {
    subject: `Je bestelling ${order.id} is bezorgd`,
    html: layout({ preheader: "Je pakket is aangekomen. Veel plezier ermee!", body }),
    text: `Hoi ${name},\n\nJe bestelling ${order.id} is bezorgd. Niet ontvangen? Laat het ons weten via ${site.contact.email}.\n\nJe hebt ${shipping.returnDays} dagen bedenktijd.`,
  };
}

/* ---------- melding voor de winkel ---------- */

export function newOrderNotificationEmail(order: Order): Email {
  const c = order.customer;
  const rows = order.lines
    .map(
      (l) => `<tr>
<td style="padding:10px 8px 10px 0;border-bottom:1px solid ${LINE};font-size:14px;"><strong>${esc(l.name)}</strong><br><span style="color:${MUTED};">${esc(l.variant || "-")}</span></td>
<td style="padding:10px 8px;border-bottom:1px solid ${LINE};font-size:14px;" align="center">${l.quantity}</td>
<td style="padding:10px 0 10px 8px;border-bottom:1px solid ${LINE};font-size:13px;color:${MUTED};font-family:monospace;">${esc(l.supplierSku ?? "nog in te vullen")}</td>
</tr>`,
    )
    .join("");
  const body =
    heading("Nieuwe bestelling", `${order.id} · ${formatPrice(order.total)}`, "Er is een nieuwe betaalde bestelling binnen. Plaats deze bij je leverancier met de gegevens hieronder.") +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
<tr><th align="left" style="font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;">Product</th><th style="font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;">Aantal</th><th align="left" style="font-size:12px;color:${MUTED};text-transform:uppercase;letter-spacing:1px;padding-bottom:6px;">SKU</th></tr>
${rows}</table>` +
    `<div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};font-weight:bold;margin-bottom:6px;">Verzenden naar</div>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;">${esc(c.firstName)} ${esc(c.lastName)}<br>${esc(c.street)}<br>${esc(c.postalCode)} ${esc(c.city)}<br>${countryName(c.country)}<br>
${esc(c.email)}${c.phone ? `<br>${esc(c.phone)}` : ""}</p>` +
    note(`Betaald: <strong>${formatPrice(order.total)}</strong> (subtotaal ${formatPrice(order.subtotal)}, verzending ${order.shipping === 0 ? "gratis" : formatPrice(order.shipping)})${order.payment ? ` · ${esc(order.payment.provider)} ${esc(order.payment.reference)}` : ""}`);
  return {
    subject: `Nieuwe bestelling ${order.id} – ${formatPrice(order.total)}`,
    html: layout({ preheader: `${order.lines.length} product(en) voor ${c.firstName} ${c.lastName}, ${c.city}`, body }),
    text: `Nieuwe bestelling ${order.id}\n\n${textItems(order)}\n\nVerzenden naar:\n${c.firstName} ${c.lastName}\n${c.street}\n${c.postalCode} ${c.city}\n${countryName(c.country)}\n${c.email}${c.phone ? `\n${c.phone}` : ""}`,
  };
}

export function supplierProblemEmail(order: Order, problem: string): Email {
  const body =
    heading("Actie nodig", `Probleem met ${order.id}`, "Deze bestelling kon niet automatisch afgehandeld worden bij de leverancier.") +
    note(`<strong>Melding:</strong> ${esc(problem)}`) +
    `<p style="margin:24px 0 0;font-size:15px;line-height:1.6;">Open <a href="${abs("/beheer")}" style="color:${NAVY};">/beheer</a> om het opnieuw te proberen of de bestelling handmatig te plaatsen. Veelvoorkomende oorzaken: te weinig CJ-saldo, een product zonder CJ-SKU, of een uitverkochte variant.</p>`;
  return {
    subject: `⚠️ Actie nodig: bestelling ${order.id}`,
    html: layout({ preheader: problem, body }),
    text: `Bestelling ${order.id} kon niet automatisch bij de leverancier geplaatst worden.

Melding: ${problem}

Ga naar ${abs("/beheer")}.`,
  };
}
