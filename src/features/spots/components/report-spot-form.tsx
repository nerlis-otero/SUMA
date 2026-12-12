"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LocationPickerLazy } from "@/features/map";
import { initialActionResult } from "@/lib/action-result";
import { compressImage, formatFileSize } from "@/lib/compress-image";
import type { MaterialType } from "@/features/offers/queries";

import { reportSpotAction } from "../actions";
import { selectClass } from "./select-class";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export function ReportSpotForm({ materials }: { materials: MaterialType[] }) {
  const [state, formAction, pending] = useActionState(reportSpotAction, initialActionResult);
  const [clientError, setClientError] = useState<string | null>(null);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const photoSeq = useRef(0);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (compressing || photoError) {
      event.preventDefault();
      return;
    }
    const data = new FormData(event.currentTarget);
    const lat = String(data.get("lat") ?? "");
    const lng = String(data.get("lng") ?? "");
    if (lat === "" || lng === "") {
      event.preventDefault();
      setClientError("Marca la ubicación del foco en el mapa antes de enviar.");
      return;
    }
    setClientError(null);
  }

  const error = clientError ?? photoError ?? state.error;

  return (
    <form action={formAction} onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" required placeholder="Botellas en la playa de Bocagrande" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea id="description" name="description" rows={3} />
      </div>
      <div className="space-y-2">
        <Label>Ubicación</Label>
        <LocationPickerLazy />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="material_type_id">Material probable (opcional)</Label>
          <select id="material_type_id" name="material_type_id" className={selectClass} defaultValue="">
            <option value="">Sin especificar</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.category} · {m.presentation}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="est_kg">Kg estimados (opcional)</Label>
          <Input id="est_kg" name="est_kg" type="number" min="0" step="any" inputMode="decimal" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="photo">Foto</Label>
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
        {photoInfo ? <p className="text-sm text-muted-foreground">{photoInfo}</p> : null}
      </div>
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>
            {state.message}{" "}
            <Link href="/avistador/mis-reportes" className="font-medium underline">
              Ver mis reportes
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="submit"
        disabled={pending || compressing || photoError != null}
        className="rounded-full bg-gradient-to-r from-[#86C23B] to-[#6DA924] px-6 font-semibold text-white shadow-[0_6px_16px_rgba(109,169,36,0.28)] hover:brightness-105"
      >
        {pending ? "Enviando…" : "Reportar foco →"}
      </Button>
    </form>
  );
}
