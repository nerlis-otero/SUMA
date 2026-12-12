"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LocationPickerLazy } from "@/features/map";
import { MaterialSuggestion } from "@/features/material-suggestion/components/material-suggestion";
import type { MaterialType } from "@/features/offers/queries";
import { initialActionResult, type ActionResult } from "@/lib/action-result";
import { compressImage, formatFileSize } from "@/lib/compress-image";

import { reportSpotAction } from "../actions";
import { selectClass } from "./select-class";
import { PhotoPickerLabel } from "@/components/ui/photo-picker-label";
import { Spinner } from "@/components/feedback/Spinner";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export function ReportSpotForm({
  materials,
  afterReportHref = "/avistador/mis-reportes",
  afterReportLabel = "Mis reportes",
}: {
  materials: MaterialType[];
  afterReportHref?: string;
  afterReportLabel?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [sentCount, setSentCount] = useState(0);
  const [isSubmitting, startTransition] = useTransition();
  const [clientError, setClientError] = useState<string | null>(null);
  const [materialId, setMaterialId] = useState("");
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

  const [state, formAction, pending] = useActionState(
    async (prev: ActionResult, data: FormData) => {
      const result = await reportSpotAction(prev, data);
      if (result.ok) {
        formRef.current?.reset();
        setMaterialId("");
        replacePhotoPreview(null);
        setPhotoInfo(null);
        setSentCount((n) => n + 1);
      }
      requestAnimationFrame(() =>
        statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return result;
    },
    initialActionResult,
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || pending || compressing || photoError) {
      return;
    }
    const data = new FormData(event.currentTarget);
    const lat = String(data.get("lat") ?? "");
    const lng = String(data.get("lng") ?? "");
    if (lat === "" || lng === "") {
      setClientError("Marca la ubicación del foco en el mapa antes de enviar.");
      requestAnimationFrame(() =>
        statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }
    setClientError(null);
    startTransition(() => formAction(data));
  }

  const error = clientError ?? photoError ?? state.error;
  const busy = isSubmitting || pending;

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
      <div ref={statusRef} aria-live="polite">
        {error ? (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : state.ok ? (
          <Alert className="rounded-2xl border-[#CBE6B0] bg-[#F2FAEC]">
            <AlertDescription className="text-foreground">
              <span className="font-semibold">
                {state.message ?? "Foco reportado. Ya aparece en el mapa"}{" "}
              </span>
              <Link
                href={afterReportHref}
                className="font-semibold text-primary underline underline-offset-4"
              >
                {afterReportLabel}
              </Link>
            </AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" required placeholder="Botellas en la playa de Bocagrande" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="photo">Foto del foco</Label>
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
        {photoInfo ? <p className="text-sm text-muted-foreground">{photoInfo}</p> : null}
        {photoPreview ? (
          <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPreview}
              alt="Vista previa de la foto del foco reportado"
              className="size-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">Foto del foco</p>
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
          materials={materials}
          onSuggest={setMaterialId}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea id="description" name="description" rows={3} />
      </div>
      <div role="group" aria-labelledby="spot-location-label" className="space-y-2">
        <p id="spot-location-label" className="text-sm leading-none font-medium select-none">
          Ubicación
        </p>
        <LocationPickerLazy key={sentCount} onChange={() => setClientError(null)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="material_type_id">Material probable (opcional)</Label>
          <select
            id="material_type_id"
            name="material_type_id"
            className={selectClass}
            value={materialId}
            onChange={(event) => setMaterialId(event.target.value)}
          >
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
      <Button
        type="submit"
        variant="cta"
        size="lg"
        disabled={busy || compressing || photoError != null}
        className="w-full rounded-full sm:w-auto"
      >
        {busy ? <><Spinner /> Enviando…</> : "Reportar foco"}
      </Button>
    </form>
  );
}
