"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { MaterialType } from "@/features/offers/queries";
import { cn } from "@/lib/utils";

import { classifyWaste, preloadWasteModel } from "../classify";
import { suggestMaterial } from "../mapping";
import { AiMascot, type MascotMood } from "./ai-mascot";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; message: string; applied: boolean; probability: number; detected: string }
  | { kind: "error" };

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className="mt-0.5 size-4 shrink-0"
      aria-hidden="true"
    >
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7M12 15v2" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 animate-spin" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function ThinkingDots() {
  return (
    <span className="inline-flex items-baseline" aria-hidden="true">
      {[0, 140, 280].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className="mx-0.5 inline-block size-1.5 animate-bounce rounded-full bg-current"
        />
      ))}
    </span>
  );
}

/**
 * SUMI, la IA de SUMA: sugiere el material desde la foto con un modelo CLIP
 * que corre en el teléfono (sin subir la foto a ningún servidor). Si falla,
 * el formulario sigue igual y el material se elige a mano.
 */
export function MaterialSuggestion({
  getPhoto,
  materials,
  onSuggest,
  hasPhoto = true,
}: {
  getPhoto: () => File | undefined;
  materials: MaterialType[];
  onSuggest: (materialId: string) => void;
  hasPhoto?: boolean;
}) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function run() {
    const photo = getPhoto();
    if (!photo || status.kind === "loading") return;
    setStatus({ kind: "loading" });
    try {
      const suggestion = suggestMaterial(await classifyWaste(photo), materials);
      if (suggestion.materialId) onSuggest(suggestion.materialId);
      setStatus({
        kind: "done",
        message: suggestion.message,
        applied: suggestion.materialId != null,
        probability: suggestion.probability,
        detected: suggestion.detected,
      });
    } catch (error) {
      console.error("Sugerencia con IA", error);
      setStatus({ kind: "error" });
    }
  }

  const mood: MascotMood =
    status.kind === "loading"
      ? "thinking"
      : status.kind === "done"
        ? "done"
        : status.kind === "error"
          ? "error"
          : "idle";

  const bubbleText =
    status.kind === "loading"
      ? "Estoy mirando la foto"
      : status.kind === "done"
        ? status.message
        : status.kind === "error"
          ? "Uy, no pude analizar la foto (revisa la conexión). Elige el material a mano, sin problema."
          : hasPhoto
            ? "¡Listo! Ya tengo la foto. Toca el botón y te sugiero el material del catálogo para que no tengas que adivinar códigos."
            : "¡Hola! Soy SUMI, tu asistente de IA. Sube la foto del foco o de tu entrega y te ayudo a identificar el material en segundos.";

  return (
    <div className="suma-rise relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#F2F9FE] to-[#EAF6DC] p-4 shadow-[0_10px_28px_rgba(27,59,95,0.08)] ring-2 ring-primary/25 sm:p-5">
      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-start sm:gap-4 sm:text-left">
        <div className="shrink-0">
          <AiMascot mood={mood} className="suma-float size-24 sm:size-28" />
        </div>

        <div className="min-w-0 w-full flex-1 space-y-2.5">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-success uppercase">SUMI</p>
            <h3 className="mt-1 text-lg leading-snug font-extrabold text-foreground">
              Te digo qué plástico es, desde la foto
            </h3>
          </div>

          <div
            key={status.kind + (hasPhoto ? "-foto" : "-sin-foto")}
            aria-live="polite"
            className="suma-rise relative rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-sm shadow-sm ring-1 ring-border"
          >
            <span
              aria-hidden="true"
              className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-t border-l border-border bg-white sm:top-5 sm:-left-1.5 sm:left-auto sm:translate-x-0"
            />
            <p className={cn(status.kind === "done" && status.applied && "font-medium text-foreground")}>
              {bubbleText}
              {status.kind === "loading" ? <ThinkingDots /> : null}
            </p>
            {status.kind === "done" ? (
              <div className="mt-2">
                <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                  <span>Confianza</span>
                  <span className="font-semibold text-foreground">
                    {Math.round(status.probability * 100)}% · {status.detected}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Confianza de la sugerencia de IA"
                  aria-valuenow={Math.round(status.probability * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E6EFF8]"
                >
                  <div
                    className="suma-grow-x h-full rounded-full bg-gradient-to-r from-success to-primary"
                    style={{ width: `${Math.round(status.probability * 100)}%` }}
                  />
                </div>
              </div>
            ) : null}
            {status.kind === "loading" ? (
              <p className="mt-1 text-xs text-muted-foreground">
                La primera vez se descarga el modelo (~53 MB) y puede tardar un poco; después
                responde en segundos y queda guardado en tu teléfono.
              </p>
            ) : null}
          </div>

          <Button
            type="button"
            variant="cta"
            size="lg"
            onClick={run}
            onPointerEnter={preloadWasteModel}
            onFocus={preloadWasteModel}
            disabled={status.kind === "loading" || !hasPhoto}
            className="w-full rounded-full sm:w-auto"
          >
            {status.kind === "loading" ? (
              <>
                <SpinnerIcon />
                Analizando…
              </>
            ) : status.kind === "error" ? (
              "Intentar de nuevo"
            ) : status.kind === "done" ? (
              "Analizar de nuevo"
            ) : (
              "Analizar foto con SUMI"
            )}
          </Button>

          {!hasPhoto && status.kind === "idle" ? (
            <p className="text-xs text-muted-foreground">
              Primero toma o sube la foto; sin foto no puedo ver el material.
            </p>
          ) : null}

          <p className="flex gap-1.5 text-left text-xs text-muted-foreground">
            <LockIcon />
            <span>
              <strong className="font-semibold text-foreground">Privacidad real:</strong> tu
              foto <strong className="font-semibold text-foreground">no se sube a ningún servidor</strong> —
              el análisis ocurre en este teléfono.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
