import type { CartItem } from "@/lib/cart/types";

export interface CustomerDetails {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  street: string;
  postalCode: string;
  city: string;
  country: "BE" | "NL";
}

export interface OrderLine {
  productId: string;
  variantId: string;
  supplierSku?: string;
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

export type OrderStatus = "pending_payment" | "paid" | "sent_to_supplier" | "shipped" | "delivered" | "cancelled";

export interface Shipment {
  carrier: string;
  trackingCode: string;
  trackingUrl: string;
}

export interface SupplierInfo {
  /** Leverancier-id, bv. "cj" of "manual". */
  name: string;
  /** Ordernummer bij de leverancier (bv. CJ order id). */
  orderId?: string;
  /** Laatste status zoals de leverancier die rapporteert. */
  status?: string;
  /** Foutmelding als doorsturen mislukt is (wordt getoond in /beheer). */
  error?: string;
  lastSyncAt?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: CustomerDetails;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  currency: "EUR";
  payment?: { provider: string; reference: string };
  supplier?: SupplierInfo;
  shipment?: Shipment;
  /** Tijdstip waarop elke status bereikt werd. */
  history?: { status: OrderStatus; at: string }[];
  /** Welke e-mails al verstuurd zijn (voorkomt dubbele mails). */
  emailsSent?: string[];
}

export interface CheckoutRequest {
  customer: CustomerDetails;
  items: CartItem[];
  acceptedTerms: boolean;
}
