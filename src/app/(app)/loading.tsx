export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando contenido">
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-full bg-secondary" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-full bg-secondary" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="space-y-3 rounded-3xl bg-white p-5 shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-border"
          >
            <div className="h-5 w-2/3 animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-full animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-secondary" />
            <div className="h-2.5 w-full animate-pulse rounded-full bg-secondary" />
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Cargando…</p>
    </div>
  );
}
