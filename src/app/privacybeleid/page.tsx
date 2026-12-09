import type { Metadata } from "next";
import { site } from "@/config/site";
import { ContentPage, DraftNotice } from "@/components/content/ContentPage";

export const metadata: Metadata = { title: "Privacybeleid", alternates: { canonical: "/privacybeleid" } };

export default function PrivacyPage() {
  return (
    <ContentPage eyebrow="Juridisch" title="Privacybeleid">
      <DraftNotice />
      <p>
        {site.company.legalName}, {site.company.address} ({site.company.vatNumber}), handelend onder de naam {site.name},
        is verantwoordelijk voor de verwerking van je persoonsgegevens zoals beschreven in dit privacybeleid, in
        overeenstemming met de Algemene Verordening Gegevensbescherming (AVG/GDPR).
      </p>
      <h2>Welke gegevens verwerken we?</h2>
      <ul>
        <li>Contactgegevens: naam, e-mailadres en (optioneel) telefoonnummer.</li>
        <li>Leveringsgegevens: adres, postcode, gemeente en land.</li>
        <li>Bestelgegevens: bestelde producten, bedragen en betaalstatus.</li>
        <li>Berichten die je ons stuurt via het contactformulier.</li>
      </ul>
      <h2>Waarom verwerken we deze gegevens?</h2>
      <ul>
        <li>Om je bestelling te verwerken, te betalen en te leveren (uitvoering van de overeenkomst).</li>
        <li>Om je vragen te beantwoorden.</li>
        <li>Om te voldoen aan wettelijke verplichtingen, zoals de boekhoudplicht.</li>
      </ul>
      <h2>Met wie delen we gegevens?</h2>
      <p>
        We delen enkel de gegevens die nodig zijn met onze betaalprovider, onze leveranciers (voor de verzending van je
        bestelling) en vervoerders. We verkopen je gegevens nooit aan derden.
      </p>
      <h2>Cookies en lokale opslag</h2>
      <p>
        We gebruiken lokale opslag in je browser enkel om de inhoud van je winkelmandje te bewaren. Er worden geen
        tracking- of advertentiecookies geplaatst.
      </p>
      <h2>Bewaartermijn</h2>
      <p>We bewaren je gegevens niet langer dan nodig is voor de doeleinden hierboven, of zolang de wet dat vereist.</p>
      <h2>Je rechten</h2>
      <p>
        Je hebt het recht op inzage, verbetering, verwijdering, beperking, overdraagbaarheid en bezwaar. Neem hiervoor
        contact op via {site.contact.email}. Je kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit (België)
        of de Autoriteit Persoonsgegevens (Nederland).
      </p>
    </ContentPage>
  );
}
