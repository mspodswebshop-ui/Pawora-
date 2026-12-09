import type { Metadata } from "next";
import Link from "next/link";
import { shipping, site } from "@/config/site";
import { ContentPage, DraftNotice } from "@/components/content/ContentPage";

export const metadata: Metadata = { title: "Algemene voorwaarden", alternates: { canonical: "/algemene-voorwaarden" } };

export default function TermsPage() {
  return (
    <ContentPage eyebrow="Juridisch" title="Algemene voorwaarden">
      <DraftNotice />
      <h2>1. Identiteit van de verkoper</h2>
      <p>
        {site.company.legalName}, handelend onder de naam {site.name}<br />
        {site.company.address}<br />
        {site.company.vatNumber}<br />
        E-mail: {site.contact.email}
      </p>
      <h2>2. Toepasselijkheid</h2>
      <p>Deze voorwaarden zijn van toepassing op elk aanbod van {site.name} en op elke overeenkomst op afstand tussen {site.name} en de klant.</p>
      <h2>3. Aanbod en prijzen</h2>
      <p>
        Alle prijzen zijn in euro en inclusief btw. Verzendkosten worden vóór het plaatsen van de bestelling duidelijk
        vermeld. Kennelijke vergissingen of fouten in het aanbod binden {site.name} niet.
      </p>
      <h2>4. Totstandkoming van de overeenkomst</h2>
      <p>De overeenkomst komt tot stand op het moment dat de klant de bestelling plaatst en de betaling succesvol is afgerond.</p>
      <h2>5. Levering</h2>
      <p>
        Producten worden rechtstreeks door onze leveranciers verzonden. De verwachte levertijd is {shipping.deliveryEstimate}.
        Zie ook ons <Link href="/verzendbeleid">verzendbeleid</Link>.
      </p>
      <h2>6. Herroepingsrecht</h2>
      <p>
        De klant heeft het recht de overeenkomst binnen {shipping.returnDays} dagen na ontvangst zonder opgave van redenen te
        herroepen. Zie ons <Link href="/retourbeleid">retourbeleid</Link>.
      </p>
      <h2>7. Conformiteit en garantie</h2>
      <p>De klant geniet de wettelijke garantie op conformiteit van de producten.</p>
      <h2>8. Klachten</h2>
      <p>Klachten kunnen gemeld worden via {site.contact.email}. We streven ernaar binnen 14 dagen een oplossing te bieden.</p>
      <h2>9. Toepasselijk recht</h2>
      <p>Op deze voorwaarden is het recht van toepassing van het land van vestiging van de verkoper, onverminderd de dwingende consumentenbescherming van het land van de klant.</p>
    </ContentPage>
  );
}
