# PAWORA – premium dog accessories webshop

Next.js 16 (App Router) + TypeScript + Tailwind CSS 4. Merkkleuren: `#172B3A` (navy) en `#F5F0E8` (crème), gedefinieerd in `src/app/globals.css`.

## Starten

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start   # productie
```

## Structuur

| Pad | Inhoud |
| --- | --- |
| `src/config/site.ts` | Bedrijfsgegevens, verzendkosten, levertijd, navigatie, sfeerbeelden |
| `src/data/products.ts` | **Tijdelijke** productdata (5 producten) |
| `src/lib/catalog` | Catalogus-toegangslaag: de enige plek waar pagina's producten ophalen |
| `src/lib/cart` | Winkelmand (localStorage) + prijsberekening (gedeeld met de server) |
| `src/lib/orders` | Validatie en orderopslag (nu in-memory) |
| `src/lib/payments` | `PaymentProvider`-interface, testprovider en Mollie |
| `src/lib/suppliers` | `SupplierAdapter`-interface voor dropshipping |
| `src/app/api` | `checkout`, `contact`, `webhooks/payment` |

## Checklist vóór livegang

- [ ] **Bedrijfsgegevens** invullen in `src/config/site.ts` (naam, adres, BTW/KBO, e-mail).
- [ ] **Juridische teksten** laten nakijken (privacy, voorwaarden, retour); verwijder daarna `<DraftNotice />`.
- [ ] **Verzendkosten, gratis-verzendgrens en levertijd** afstemmen op je leverancier.
- [ ] **Betalingen**: `PAYMENT_PROVIDER=mollie` + `MOLLIE_API_KEY`. De webhook (`/api/webhooks/payment`) moet publiek bereikbaar zijn.
- [ ] **Database** voor orders: vervang de in-memory `Map` in `src/lib/orders/index.ts` (orders verdwijnen nu bij een herstart).
- [ ] **E-mail**: contactformulier en orderbevestigingen koppelen aan een maildienst (Resend, Postmark…); `/api/contact` logt nu enkel.
- [ ] **Beelden**: vervang de productillustraties (`public/products`) door echte productfoto's en de Unsplash-sfeerbeelden in `site.ts` door eigen beelden. Voeg het CDN van de leverancier toe aan `images.remotePatterns` in `next.config.ts`.

## Dropshippingleverancier koppelen

1. Implementeer `SupplierAdapter` (`src/lib/suppliers/types.ts`): `fetchProducts`, `placeOrder`, `getTracking`.
2. Registreer de adapter in `src/lib/suppliers/index.ts` en zet `SUPPLIER=<id>`.
3. Laat `src/lib/catalog/index.ts` producten uit de adapter (of een gesynchroniseerde database) lezen. Pagina's hoeven niet te veranderen.
4. Vul per variant `supplierSku` in; die wordt meegegeven in elke order.
5. Na een betaling met status `paid` stuurt de webhook de order automatisch door via `placeOrder`.

## Eerlijkheid

Er staan bewust geen beoordelingen, kortingen, "nog X op voorraad"-meldingen of afgeleide claims (materialen, afmetingen) in de tijdelijke data. Voeg die pas toe als ze uit echte leveranciers- of klantdata komen.
