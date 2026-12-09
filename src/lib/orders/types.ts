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

export type OrderStatus = "pending_payment" | "paid" | "sent_to_supplier" | "shipped" | "cancelled";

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
}

export interface CheckoutRequest {
  customer: CustomerDetails;
  items: CartItem[];
  acceptedTerms: boolean;
}
