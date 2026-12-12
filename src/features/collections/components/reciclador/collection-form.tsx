"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitCollectionAction } from "@/features/collections/actions";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { compressImage, formatFileSize } from "@/lib/compress-image";
import { MATERIAL_CONDITION_LABELS } from "@/lib/format";

type RouteOption = { id: string; label: string; materialTypeId: number };

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

const selectClassName =
  "h-9 w-full min-w-0 rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export function CollectionForm({
  routes,
  requestedRouteId,
  materialTypes,
}: {
  routes: RouteOption[];
  requestedRouteId?: string;
  materialTypes: MaterialType[];
}) {
  const [state, formAction, pending] = useActionState(submitCollectionAction, initialActionResult);
  const requestedMissing = requestedRouteId != null && !routes.some(({ id }) => id === requestedRouteId);
  const [routeId, setRouteId] = useState(requestedMissing ? "" : (requestedRouteId ?? routes[0]?.id ?? ""));
  const [materialOverride, setMaterialOverride] = useState<string>();
  const [weight, setWeight] = useState("");
  const [condition, setCondition] = useState("");
  const [origin, setOrigin] = useState("");
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const photoSeq = useRef(0);
  const route = routes.find(({ id }) => id === routeId);

  // La revalidación puede quitar la última ruta asignada después del envío.
  if (state.ok || routes.length === 0) {
    return (
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="space-y-4 p-6">
          <Alert className="rounded-2xl border-[#CBE6B0] bg-[#F4FAEC]">
            <AlertDescription className="space-y-2 text-[#1B3B5F]">
              <p className="font-semibold">
                {state.ok ? "Entrega enviada para revisión" : "No tienes rutas asignadas."}
              </p>
              <Link
                href="/reciclador/rutas"
                className="inline-block font-semibold text-[#257BC0] underline underline-offset-4"
              >
                Ver mis rutas →
              </Link>
            </AlertDescription>
          </Alert>
        </div>
        <CardWaveBottom variant={state.ok ? "green" : "ocean"} />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
      <div className="p-6 pb-4">
        <form
          action={formAction}
          className="space-y-4"
          onSubmit={(event) => {
            if (compressing || photoError) event.preventDefault();
          }}
        >
          {requestedMissing && (
            <Alert>
              <AlertDescription>
                La ruta solicitada ya no está disponible para entregar. Elige una ruta de la lista.
              </AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="route_id">Ruta</Label>
            <select
              id="route_id"
              name="route_id"
              className={selectClassName}
              value={routeId}
              onChange={(event) => {
                setRouteId(event.target.value);
                setMaterialOverride(undefined);
              }}
              required
            >
              <option value="" disabled>Elige una ruta</option>
              {routes.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight_kg">Peso (kg)</Label>
            <Input
              id="weight_kg"
              name="weight_kg"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="material_type_id">Material</Label>
            <select
              id="material_type_id"
              name="material_type_id"
              className={selectClassName}
              value={materialOverride ?? (route ? String(route.materialTypeId) : "")}
              onChange={(event) => setMaterialOverride(event.target.value)}
              required
            >
              <option value="" disabled>Selecciona el material</option>
              {materialTypes.map(({ id, category, presentation }) => (
                <option key={id} value={id}>{category} · {presentation}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="material_condition">Estado del material</Label>
            <select
              id="material_condition"
              name="material_condition"
              className={selectClassName}
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
              required
            >
              <option value="" disabled>Selecciona el estado</option>
              {Object.entries(MATERIAL_CONDITION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="origin">Origen (opcional)</Label>
            <Input
              id="origin"
              name="origin"
              placeholder="Playa, canal o zona"
              value={origin}
              onChange={(event) => setOrigin(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="photo">Foto (opcional)</Label>
            <Input
              id="photo"
              name="photo"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={async (event) => {
                const input = event.currentTarget;
                const seq = ++photoSeq.current;
                const file = input.files?.[0];
                setPhotoError(null);
                if (!file) {
                  setCompressing(false);
                  return setPhotoInfo(null);
                }
                setCompressing(true);
                setPhotoInfo("Optimizando foto...");
                const result = await compressImage(file);
                if (seq !== photoSeq.current) return;
                setCompressing(false);
                if (result !== file) {
                  const dt = new DataTransfer();
                  dt.items.add(result);
                  input.files = dt.files;
                }
                if (result.size > MAX_PHOTO_BYTES) {
                  setPhotoInfo(null);
                  setPhotoError("La foto pesa más de 4 MB. Elige una más liviana.");
                  return;
                }
                setPhotoInfo(`Foto lista: ${formatFileSize(result.size)}`);
              }}
            />
            {photoInfo && <p className="text-sm text-muted-foreground">{photoInfo}</p>}
            {photoError && <p className="text-sm text-destructive">{photoError}</p>}
          </div>

          {state.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={pending || compressing || photoError != null}
            className="rounded-full bg-gradient-to-r from-[#86C23B] to-[#6DA924] px-6 font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105"
          >
            {pending ? "Enviando…" : "Enviar entrega →"}
          </Button>
        </form>
      </div>
      <CardWaveBottom variant="green" />
    </div>
  );
}
