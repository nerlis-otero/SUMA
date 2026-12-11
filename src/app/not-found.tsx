import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-2 p-6">
      <p>No encontramos esta página.</p>
      <Link href="/" className="font-medium underline">
        Volver al inicio
      </Link>
    </div>
  );
}
