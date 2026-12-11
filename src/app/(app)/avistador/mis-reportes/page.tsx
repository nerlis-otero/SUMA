// Reportes propios y opcion de cambiarse a reciclador. RPC: become_collector.

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BecomeCollectorCard } from "@/features/spots/components/become-collector-card";
import { listMySpots } from "@/features/spots/queries";
import { formatDate, SPOT_STATUS_LABELS } from "@/lib/format";

export default async function Page() {
  const spots = await listMySpots();

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Mis reportes</h1>
      {spots.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aún no has reportado focos.</p>
      ) : (
        <ul className="space-y-3">
          {spots.map((spot) => (
            <li key={spot.id}>
              <Card>
                <CardContent className="flex items-center gap-3">
                  {spot.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={spot.photo_url} alt={spot.title} className="size-16 rounded-md object-cover" />
                  ) : null}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate font-medium">{spot.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(spot.created_at)}</p>
                  </div>
                  <Badge variant="secondary">{SPOT_STATUS_LABELS[spot.status]}</Badge>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <BecomeCollectorCard />
    </main>
  );
}
