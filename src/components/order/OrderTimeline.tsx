import type { Order, OrderStatus } from "@/lib/orders/types";
import { CheckIcon } from "@/components/ui/icons";

const STEPS: { key: OrderStatus; label: string; text: string }[] = [
  { key: "paid", label: "Bevestigd", text: "Betaling ontvangen" },
  { key: "sent_to_supplier", label: "In behandeling", text: "Wordt klaargemaakt" },
  { key: "shipped", label: "Verzonden", text: "Onderweg naar jou" },
  { key: "delivered", label: "Bezorgd", text: "Aangekomen" },
];

const RANK: Record<OrderStatus, number> = {
  pending_payment: 0,
  paid: 1,
  sent_to_supplier: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 0,
};

function when(order: Order, status: OrderStatus): string | undefined {
  const at = order.history?.find((h) => h.status === status)?.at;
  return at ? new Date(at).toLocaleDateString("nl-BE", { day: "numeric", month: "short" }) : undefined;
}

export function OrderTimeline({ order }: { order: Order }) {
  const rank = RANK[order.status];
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((s, i) => {
        const done = i + 1 <= rank;
        const current = i + 1 === rank;
        const date = when(order, s.key);
        return (
          <li key={s.key} className="relative text-center">
            {i > 0 && (
              <span
                aria-hidden
                className={`absolute right-1/2 top-4 h-px w-full -translate-y-1/2 ${done ? "bg-navy" : "bg-navy/15"}`}
                style={{ right: "calc(50% + 1.1rem)", width: "calc(100% - 2.2rem)" }}
              />
            )}
            <span
              className={`relative mx-auto grid h-8 w-8 place-items-center rounded-full text-sm font-semibold ${
                done ? "bg-navy text-cream" : "bg-cream text-navy/50 ring-1 ring-navy/15"
              } ${current ? "ring-4 ring-navy/10" : ""}`}
            >
              {done ? <CheckIcon width={15} height={15} /> : i + 1}
            </span>
            <span className={`mt-3 block text-sm leading-tight ${current ? "font-semibold" : done ? "" : "text-navy/50"}`}>{s.label}</span>
            <span className="mt-1 block text-xs text-navy/55">{date ?? s.text}</span>
          </li>
        );
      })}
    </ol>
  );
}
