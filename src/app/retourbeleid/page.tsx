import type { Metadata } from "next";
import Link from "next/link";
import { shipping } from "@/config/site";
import { ContentPage, DraftNotice } from "@/components/content/ContentPage";

export const metadata: Metadata = { title: "Retourbeleid", alternates: { canonical: "/retourbeleid" } };

export default function ReturnPolicyPage() {
  return (
    <ContentPage eyebrow="Klantenservice" title="Retourbeleid">
      <DraftNotice />
      <h2>Herroepingsrecht</h2>
      <p>
        Als consument heb je het recht om je aankoop binnen {shipping.returnDays} dagen na ontvangst zonder opgave van reden
        te herroepen.
      </p>
      <h2>Zo meld je een retour aan</h2>
      <ul>
        <li>Neem binnen {shipping.returnDays} dagen na ontvangst <Link href="/contact">contact</Link> met ons op en vermeld je bestelnummer.</li>
        <li>Je ontvangt van ons de retourinstructies en het retouradres.</li>
        <li>Stuur het product binnen {shipping.returnDays} dagen na je melding terug, onbeschadigd en indien mogelijk in de originele verpakking.</li>
      </ul>
      <h2>Terugbetaling</h2>
      <p>
        We betalen het aankoopbedrag, inclusief de oorspronkelijke standaard verzendkosten, terug binnen 14 dagen na je
        herroeping. We mogen wachten met terugbetalen tot we het product hebben ontvangen. De kosten voor het terugsturen zijn
        voor rekening van de klant, tenzij anders vermeld.
      </p>
      <h2>Defect of verkeerd product</h2>
      <p>Heb je een defect of verkeerd product ontvangen? Neem contact op, dan lossen we dit kosteloos voor je op.</p>
    </ContentPage>
  );
}
