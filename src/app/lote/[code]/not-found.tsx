import Link from "next/link";

export default function LotNotFound() {
  return (
    <div className="space-y-2 p-6">
      <p>No encontramos ese lote. Revisa el código del QR.</p>
      <Link href="/" className="font-medium underline">
        Volver al inicio
      </Link>
    </div>
  );
}
