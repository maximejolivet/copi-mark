"use client";

import { useRef, useState, type PointerEvent } from "react";
import { contextOf } from "@/lib/watermark/canvas";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import FileField from "@/components/FileField";
import { useLocale } from "@/lib/i18n/locale";
import type { MessageKey } from "@/lib/i18n/messages";
import { first } from "@/lib/utils";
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
  const { t } = useLocale();
  const [error, setError] = useState<MessageKey | null>(null);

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
      setError("sig.unreadable");
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={pad}
        width={PAD_WIDTH}
        height={PAD_HEIGHT}
        role="img"
        aria-label={t("sig.pad")}
        onPointerDown={startStroke}
        onPointerMove={extendStroke}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        className="w-full cursor-crosshair touch-none rounded-2xl border border-field bg-white"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-soft">{t("sig.hint")}</p>
        <Button type="button" variant="ghost" onClick={clear} className="h-11 px-3 underline underline-offset-4">
          {t("sig.clear")}
        </Button>
      </div>
      <label htmlFor="signature-file" className="text-sm font-medium">
        {t("sig.import")}
      </label>
      <FileField id="signature-file" accept="image/png,image/jpeg,image/webp" onPick={([file]) => importImage(file)} />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {t(error)}
        </p>
      )}
      {signature && (
        <>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <Label htmlFor="signature-size" className="text-sm font-normal">{t("sig.size")}</Label>
              <span className="tabular-nums text-soft">{Math.round(width * 100)} %</span>
            </div>
            <Slider
              id="signature-size"
              min={5}
              max={60}
              step={1}
              value={[Math.round(width * 100)]}
              onValueChange={(value) => onWidthChange(first(value) / 100)}
            />
          </div>
          <p className="text-sm text-soft">{t("sig.place")}</p>
        </>
      )}
    </div>
  );
}
