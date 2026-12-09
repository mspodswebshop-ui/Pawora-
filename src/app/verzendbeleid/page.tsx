import type { Metadata } from "next";
import { shipping } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { ContentPage, DraftNotice } from "@/components/content/ContentPage";

export const metadata: Metadata = { title: "Verzendbeleid", alternates: { canonical: "/verzendbeleid" } };

export default function ShippingPolicyPage() {
  return (
    <ContentPage eyebrow="Klantenservice" title="Verzendbeleid">
      <DraftNotice />
      <h2>Leveringsgebied</h2>
      <p>We leveren in België en Nederland.</p>
      <h2>Levertijd</h2>
      <p>
        Onze producten worden rechtstreeks vanuit het magazijn van onze leveranciers naar jou verzonden. De verwachte
        levertijd bedraagt {shipping.deliveryEstimate} na bevestiging van je betaling. Het kan voorkomen dat een bestelling
        in meerdere pakketten geleverd wordt.
      </p>
      <h2>Verzendkosten</h2>
      <p>
        De verzendkosten bedragen {formatPrice(shipping.standardCost)} per bestelling
        {shipping.freeFrom !== null && <>; vanaf een bestelbedrag van {formatPrice(shipping.freeFrom)} is de verzending gratis</>}.
        De verzendkosten worden altijd getoond vóór je je bestelling plaatst.
      </p>
      <h2>Track & trace</h2>
      <p>Zodra je bestelling verzonden is, ontvang je indien beschikbaar een trackingcode per e-mail.</p>
      <h2>Vertraging of beschadiging</h2>
      <p>Is je pakket vertraagd of beschadigd aangekomen? Neem contact op met onze klantenservice, dan zoeken we samen naar een oplossing.</p>
    </ContentPage>
  );
}
