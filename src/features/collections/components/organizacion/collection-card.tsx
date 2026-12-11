import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Collection } from "@/features/collections/queries";
import { formatKg, MATERIAL_CONDITION_LABELS, REVIEW_STATUS_LABELS } from "@/lib/format";

export function CollectionCard({
  collection,
  children,
}: {
  collection: Collection;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="break-words">{collection.collector.full_name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <dl className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Material</dt>
          <dd>{collection.material.category} · {collection.material.presentation}</dd>
          <dt className="text-muted-foreground">Estado</dt>
          <dd><Badge variant="outline">{MATERIAL_CONDITION_LABELS[collection.material_condition]}</Badge></dd>
          <dt className="text-muted-foreground">Peso</dt>
          <dd>{formatKg(collection.weight_kg)}</dd>
          <dt className="text-muted-foreground">Origen</dt>
          <dd className="break-words">{collection.origin ?? "Sin origen indicado"}</dd>
          <dt className="text-muted-foreground">Revisión</dt>
          <dd><Badge variant="outline">{REVIEW_STATUS_LABELS[collection.review]}</Badge></dd>
        </dl>
        {collection.photo_url && (
          <a href={collection.photo_url} target="_blank" rel="noreferrer" className="inline-block rounded">
            {/* La URL de evidencia proviene del bucket público de Supabase. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={collection.photo_url}
              alt="Abrir foto de la entrega en otra pestaña"
              width={112}
              height={80}
              loading="lazy"
              className="h-20 w-28 rounded border object-cover"
            />
          </a>
        )}
      </CardContent>
      {children && <CardFooter className="mt-auto flex-wrap gap-2">{children}</CardFooter>}
    </Card>
  );
}
