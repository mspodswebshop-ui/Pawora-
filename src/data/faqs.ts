import { shipping } from "@/config/site";
import { formatPrice } from "@/lib/format";

export const faqs: { q: string; a: string }[] = [
  { q: "Naar welke landen leveren jullie?", a: "We leveren in België en Nederland." },
  {
    q: "Hoe lang duurt de levering?",
    a: `Onze producten worden rechtstreeks vanuit het magazijn van onze leverancier verzonden. De verwachte levertijd is ${shipping.deliveryEstimate}.`,
  },
  {
    q: "Wat kost de verzending?",
    a: `De verzendkosten bedragen ${formatPrice(shipping.standardCost)}${shipping.freeFrom !== null ? `; vanaf ${formatPrice(shipping.freeFrom)} is de verzending gratis` : ""}.`,
  },
  {
    q: "Kan ik mijn bestelling retourneren?",
    a: `Ja. Je hebt ${shipping.returnDays} dagen bedenktijd na ontvangst. Neem contact op met onze klantenservice om een retour aan te melden.`,
  },
  { q: "Worden mijn producten in één pakket geleverd?", a: "Niet altijd. Omdat producten rechtstreeks door onze leveranciers verzonden worden, kan een bestelling in meerdere pakketten aankomen." },
  { q: "Zijn de prijzen inclusief btw?", a: "Ja, alle prijzen op de website zijn inclusief btw." },
  { q: "Hoe kan ik jullie bereiken?", a: "Via het contactformulier of per e-mail. We helpen je zo snel mogelijk verder." },
];
