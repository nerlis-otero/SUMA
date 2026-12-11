// Trazabilidad del lote por codigo QR (shipments y shipment_items), solo usuarios autenticados. RPC: ninguna.

export default async function Page({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <main>
      <h1>Lote {code}</h1>
    </main>
  );
}
