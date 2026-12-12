import { Spinner } from "@/components/feedback/Spinner";
import { cn } from "@/lib/utils";

/**
 * Zona tactil grande para elegir o tomar una foto. Va justo despues de un
 * <input type="file" className="peer sr-only h-px w-px p-0"> y lo activa via htmlFor;
 * el foco del input se ve en la zona (peer-focus-visible).
 */
export function PhotoPickerLabel({
  htmlFor,
  hasPhoto,
  busy = false,
}: {
  htmlFor: string;
  hasPhoto: boolean;
  busy?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 transition-colors touch-manipulation",
        "border-[#B9D6EE] bg-[#F4FAFF] text-[#1B3B5F] hover:border-primary hover:bg-[#EAF4FD] active:scale-[0.99] motion-reduce:active:scale-100",
        "peer-focus-visible:border-primary peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_16px_rgba(30,108,184,0.28)]"
      >
        {busy ? (
          <Spinner className="size-5" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <path d="M3.5 8.2c0-1.1.9-2 2-2h2.1l1.3-1.9h6.2l1.3 1.9h2.1c1.1 0 2 .9 2 2v9.3c0 1.1-.9 2-2 2h-13c-1.1 0-2-.9-2-2V8.2Z" />
            <circle cx="12" cy="12.6" r="3.4" />
          </svg>
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">
          {busy ? "Preparando la foto…" : hasPhoto ? "Cambiar foto" : "Tomar o subir foto"}
        </span>
        <span className="block text-xs text-muted-foreground">Se optimiza antes de enviarla</span>
      </span>
    </label>
  );
}
