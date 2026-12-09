import type { Email } from "./templates";

/**
 * Verstuurt e-mail via Resend (https://resend.com).
 * Nodig in de omgeving:
 *   RESEND_API_KEY  – API-sleutel van Resend
 *   EMAIL_FROM      – afzender, bv. "PAWORA <bestellingen@pawora.shop>" (domein moet geverifieerd zijn)
 *   EMAIL_REPLY_TO  – optioneel, adres waarop klanten antwoorden
 * Zonder RESEND_API_KEY wordt de mail alleen gelogd (niets verstuurd).
 */
export async function sendEmail(to: string, email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email] niet verstuurd (geen RESEND_API_KEY/EMAIL_FROM): "${email.subject}" → ${to}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
      }),
    });
    if (!res.ok) {
      console.error(`[email] versturen mislukt (${res.status}): ${await res.text()}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] versturen mislukt", err);
    return false;
  }
}

/** Adres waar de winkel meldingen over nieuwe bestellingen en problemen ontvangt. */
export const shopNotifyAddress = () => process.env.SHOP_NOTIFY_EMAIL;
