import Link from "next/link";
import { PawIcon } from "./icons";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="PAWORA – naar de homepagina" className={`inline-flex items-center gap-2 ${className}`}>
      <PawIcon width={20} height={20} />
      <span className="font-display text-[1.35rem] font-semibold tracking-[0.16em]">PAWORA</span>
    </Link>
  );
}
