import type { ReactNode } from "react";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import type { Collection } from "@/features/collections/queries";
import { formatKg, MATERIAL_CONDITION_LABELS, REVIEW_STATUS_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types/database";

const REVIEW_STYLES: Record<Enums<"review_status">, string> = {
  pendiente: "bg-[#FFF6DF] text-[#8E5B00]",
  aprobada: "bg-[#EAF6DC] text-[#2A5B10]",
  rechazada: "bg-[#FEECEC] text-[#B42318]",
};

export function CollectionCard({
  collection,
  children,
}: {
  collection: Collection;
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
      <div className="space-y-4 p-5 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="break-words text-base font-bold text-[#1B3B5F]">
            {collection.collector.full_name}
          </h3>
          <span
            className={cn(
              "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold",
              REVIEW_STYLES[collection.review],
            )}
          >
            {REVIEW_STATUS_LABELS[collection.review]}
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-4">
          {collection.photo_url ? (
            <a
              href={collection.photo_url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 overflow-hidden rounded-2xl ring-1 ring-[#D5E6F5]"
            >
              {/* La URL de evidencia proviene del bucket público de Supabase. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={collection.photo_url}
                alt="Abrir foto de la entrega en otra pestaña"
                width={112}
                height={80}
                loading="lazy"
                className="h-24 w-28 object-cover"
              />
            </a>
          ) : null}

          <dl className="min-w-0 flex-1 space-y-1.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#4C6B8A]">Material:</dt>
              <dd className="text-right font-semibold text-[#1B3B5F]">
                {collection.material.category} · {collection.material.presentation}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#4C6B8A]">Estado:</dt>
              <dd>
                <span className="inline-block rounded-full bg-[#E5F2FB] px-2.5 py-0.5 text-xs font-semibold text-[#257BC0]">
                  {MATERIAL_CONDITION_LABELS[collection.material_condition]}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#4C6B8A]">Peso:</dt>
              <dd className="font-semibold text-[#1B3B5F]">
                {formatKg(collection.weight_kg)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#4C6B8A]">Origen:</dt>
              <dd className="break-words text-right font-medium text-[#1B3B5F]">
                {collection.origin ?? "Sin origen indicado"}
              </dd>
            </div>
          </dl>
        </div>

        {children ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#E6F0FA] pt-3">
            {children}
          </div>
        ) : null}
      </div>

      <CardWaveBottom variant={collection.review === "aprobada" ? "green" : "ocean"} />
    </article>
  );
}
