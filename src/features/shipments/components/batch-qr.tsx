"use client";

import { useRef, useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export function BatchQr({
  code,
  size = 128,
  showDownload = true,
}: {
  code: string;
  size?: number;
  showDownload?: boolean;
}) {
  const origin = useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => null,
  );
  const box = useRef<HTMLDivElement>(null);

  function download() {
    const svg = box.current?.querySelector("svg");
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(
      new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${code}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={box} style={{ width: size, height: size }}>
        {origin ? (
          <QRCodeSVG
            value={`${origin}/lote/${code}`}
            size={size}
            marginSize={2}
          />
        ) : (
          <div className="h-full w-full rounded-md border bg-muted" />
        )}
      </div>
      <span className="font-mono text-sm">{code}</span>
      {showDownload ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={download}
          disabled={!origin}
        >
          Descargar QR
        </Button>
      ) : null}
    </div>
  );
}
