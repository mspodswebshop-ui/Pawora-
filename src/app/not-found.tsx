import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-5xl">Deze pagina bestaat niet</h1>
      <p className="mt-4 text-navy/70">Misschien is ze verplaatst, of is de link niet juist.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn btn-outline">Home</Link>
        <Link href="/shop" className="btn btn-primary">Bekijk de collectie</Link>
      </div>
    </div>
  );
}
