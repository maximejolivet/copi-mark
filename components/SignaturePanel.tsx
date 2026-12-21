"use client";

import { useRef, useState, type PointerEvent } from "react";
import { contextOf } from "@/lib/watermark/canvas";
import { exportSignature, loadImage, type Signature } from "@/lib/watermark/sign";

const PAD_WIDTH = 480;
const PAD_HEIGHT = 192;

type Props = {
  signature: Signature | null;
  onSignature: (signature: Signature | null) => void;
  width: number; // fraction of the page width
  onWidthChange: (width: number) => void;
};

export default function SignaturePanel({ signature, onSignature, width, onWidthChange }: Props) {
  const pad = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pointer position in the pad's own pixels, whatever its displayed size.
  const pointOf = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (PAD_WIDTH / rect.width),
      y: (e.clientY - rect.top) * (PAD_HEIGHT / rect.height),
    };
  };

  const startStroke = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPoint.current = pointOf(e);
  };

  const extendStroke = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!lastPoint.current) return;
    const ctx = contextOf(e.currentTarget);
    const next = pointOf(e);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    lastPoint.current = next;
  };

  const endStroke = async (e: PointerEvent<HTMLCanvasElement>) => {
    if (!lastPoint.current) return;
    lastPoint.current = null;
    onSignature(await exportSignature(e.currentTarget));
  };

  const clearPad = () => {
    if (pad.current) contextOf(pad.current).clearRect(0, 0, PAD_WIDTH, PAD_HEIGHT);
  };

  const clear = () => {
    clearPad();
    setError(null);
    onSignature(null);
  };

  const importImage = async (file: File) => {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      clearPad();
      setError(null);
      onSignature({ url, ratio: img.naturalHeight / img.naturalWidth });
    } catch {
      URL.revokeObjectURL(url);
      setError("Cette image ne peut pas être lue. Essayez un PNG ou un JPEG.");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={pad}
        width={PAD_WIDTH}
        height={PAD_HEIGHT}
        role="img"
        aria-label="Zone de dessin de la signature"
        onPointerDown={startStroke}
        onPointerMove={extendStroke}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        className="w-full cursor-crosshair touch-none rounded-lg border border-field bg-white"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted">Dessinez à la souris ou au doigt.</p>
        <button type="button" onClick={clear} className="min-h-11 px-3 text-fg underline underline-offset-4">
          Effacer
        </button>
      </div>
      <label htmlFor="signature-file" className="text-sm font-medium">
        Ou importer une image
      </label>
      <input
        id="signature-file"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) importImage(file);
          e.target.value = "";
        }}
        className="min-h-11 w-full text-sm text-muted file:mr-3 file:border file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-accent-hover"
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {signature && (
        <>
          <label className="flex flex-col gap-1 text-sm">
            <span className="flex justify-between">
              Taille <span className="tabular-nums text-muted">{Math.round(width * 100)} %</span>
            </span>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={Math.round(width * 100)}
              onChange={(e) => onWidthChange(Number(e.target.value) / 100)}
              className="h-11 accent-accent"
            />
          </label>
          <p className="text-sm text-muted">Cliquez sur une page pour y placer la signature.</p>
        </>
      )}
    </div>
  );
}
