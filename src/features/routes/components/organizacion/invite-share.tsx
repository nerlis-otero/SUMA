"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Codigo recien generado: el reciclador tiene 15 minutos para usarlo, asi que
 * se puede copiar o mandar por WhatsApp en un toque y se ve cuanto le queda.
 */
export function InviteShare({
  code,
  expiresAt,
  expiresLabel,
}: {
  code: string;
  expiresAt: string | null;
  expiresLabel: string | null;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const expiresMs = expiresAt ? new Date(expiresAt).getTime() : Number.NaN;
  const minutesLeft = Number.isNaN(expiresMs)
    ? null
    : Math.max(0, Math.ceil((expiresMs - now) / 60_000));
  const expired = minutesLeft === 0;

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  }

  function whatsappHref() {
    const text = `Te invito a mi organización en SUMA. Regístrate como reciclador "Con organización" y usa el código ${code} (vale 15 minutos y sirve una sola vez): ${window.location.origin}/registro`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="space-y-3 rounded-2xl bg-[#F2FAEC] p-4 ring-1 ring-[#CBE6B0]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <code className="font-mono text-xl font-extrabold tracking-wider text-foreground select-all">
          {code}
        </code>
        {minutesLeft !== null ? (
          <span
            className={
              expired
                ? "rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-[#B42318] ring-1 ring-[#F5C2C0]"
                : "rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-[#2A5B10] ring-1 ring-[#CBE6B0]"
            }
          >
            {expired
              ? "Vencido: genera otro"
              : `Vence en ${minutesLeft} min${expiresLabel ? ` (${expiresLabel})` : ""}`}
          </span>
        ) : null}
      </div>
      {!expired ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="brand" className="rounded-full" onClick={copyCode}>
            Copiar código
          </Button>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => {
              event.currentTarget.href = whatsappHref();
            }}
            className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-secondary"
          >
            Enviar por WhatsApp
          </a>
          <span aria-live="polite" className="text-sm font-medium text-[#2A5B10]">
            {copied === "ok" ? "Código copiado" : null}
            {copied === "error" ? (
              <span className="text-destructive">No se pudo copiar: selecciona el código.</span>
            ) : null}
          </span>
        </div>
      ) : null}
      <p className="text-xs font-medium text-[#2A5B10]">
        Compártelo con una sola persona. Sirve para un registro y vence en 15 minutos.
      </p>
    </div>
  );
}
