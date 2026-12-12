"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";


import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { selectClass } from "@/components/ui/select-class";
import { submitCollectionAction } from "@/features/collections/actions";
import { MaterialSuggestion } from "@/features/material-suggestion/components/material-suggestion";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult } from "@/lib/action-result";
import { compressImage, formatFileSize } from "@/lib/compress-image";
import { formatCOP, MATERIAL_CONDITION_LABELS } from "@/lib/format";
import { Spinner } from "@/components/feedback/Spinner";
import { PhotoPickerLabel } from "@/components/ui/photo-picker-label";
import { useSubmitKeepingValues } from "@/lib/use-submit-keeping-values";

type RouteOption = { id: string; label: string; materialTypeId: number; pricePerKg: number };

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

const selectClassName = selectClass;

type CollectionFormProps = {
  routes: RouteOption[];
  requestedRouteId?: string;
  materialTypes: MaterialType[];
};

/**
 * Formulario de entrega. Cada envio correcto muestra la confirmacion; "Registrar
 * otra entrega" monta un formulario nuevo (key) para la siguiente ruta.
 */
export function CollectionForm({ requestedRouteId, ...props }: CollectionFormProps) {
  const [round, setRound] = useState(0);
  return (
    <CollectionFormFields
      key={round}
      {...props}
      // La ruta pedida por URL solo aplica al primer formulario: tras enviarla ya no esta abierta.
      requestedRouteId={round === 0 ? requestedRouteId : undefined}
      onAnother={() => setRound((n) => n + 1)}
    />
  );
}

function CollectionFormFields({
  routes,
  requestedRouteId,
  materialTypes,
  onAnother,
}: CollectionFormProps & { onAnother: () => void }) {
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
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoPreviewRef = useRef<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const photoSeq = useRef(0);

  function replacePhotoPreview(url: string | null) {
    if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    photoPreviewRef.current = url;
    setPhotoPreview(url);
  }

  useEffect(
    () => () => {
      if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    },
    [],
  );
  const route = routes.find(({ id }) => id === routeId);
  // Sin esto, un error del servidor vaciaba el <input type=file> mientras la vista
  // previa seguia visible, y el siguiente envio salia sin foto.
  const { onSubmit } = useSubmitKeepingValues(formAction, {
    canSubmit: () => !compressing && photoError == null,
  });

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
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {state.ok && routes.length > 0 ? (
                  <Button type="button" variant="cta" className="rounded-full" onClick={onAnother}>
                    Registrar otra entrega
                  </Button>
                ) : null}
                <Link
                  href="/reciclador/rutas"
                  className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
                >
                  Ver mis rutas
                </Link>
              </div>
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
          onSubmit={onSubmit}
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
            {route && Number(weight) > 0 ? (
              <p className="text-sm font-semibold text-success" aria-live="polite">
                ≈ {formatCOP(Number(weight) * route.pricePerKg)} según el precio de esta ruta (
                {formatCOP(route.pricePerKg)}/kg)
              </p>
            ) : null}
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
              className="peer sr-only h-px w-px p-0"
              ref={photoInputRef}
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
                  replacePhotoPreview(null);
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
                  replacePhotoPreview(null);
                  setPhotoError("La foto pesa más de 4 MB. Elige una más liviana.");
                  return;
                }
                replacePhotoPreview(URL.createObjectURL(result));
                setPhotoInfo(`Foto lista: ${formatFileSize(result.size)}`);
              }}
            />
            <PhotoPickerLabel htmlFor="photo" hasPhoto={photoPreview != null} busy={compressing} />
            {photoInfo && <p className="text-sm text-muted-foreground">{photoInfo}</p>}
            {photoError && <p className="text-sm text-destructive">{photoError}</p>}
            {photoPreview ? (
              <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt="Vista previa de la foto de tu entrega"
                  className="size-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">Foto de tu entrega</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (photoInputRef.current) photoInputRef.current.value = "";
                    replacePhotoPreview(null);
                    setPhotoInfo(null);
                    setPhotoError(null);
                  }}
                >
                  Quitar
                </Button>
              </div>
            ) : null}
            <MaterialSuggestion
              key={photoPreview ?? "sin-foto"}
              hasPhoto={photoPreview != null}
              getPhoto={() => photoInputRef.current?.files?.[0]}
              materials={materialTypes}
              onSuggest={setMaterialOverride}
            />
          </div>

          {state.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          <div className="sticky bottom-3 z-10 sm:static">
            <Button
              type="submit"
              variant="cta"
              size="lg"
              disabled={pending || compressing || photoError != null}
              className="w-full rounded-full sm:w-auto"
            >
              {pending ? <><Spinner /> Enviando…</> : "Enviar entrega"}
            </Button>
          </div>
        </form>
      </div>
      <CardWaveBottom variant="green" />
    </div>
  );
}
