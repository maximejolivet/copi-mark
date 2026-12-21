"use client";

import { useCallback, useRef, useState } from "react";
import { watermarkDocument, WatermarkError } from "@/lib/watermark";
import type { Watermark, WatermarkStyle } from "@/lib/watermark/style";
import type { MessageKey } from "@/lib/i18n/messages";


export type PreviewStatus = "idle" | "loading" | "ready" | "error";

// Holds the watermarked pages for download. The preview itself is drawn by the
// component, from the original file, with the applied watermark (text and style) as an overlay.
export function useWatermarkPreview() {
  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [applied, setApplied] = useState<Watermark | null>(null);
  const [error, setError] = useState<MessageKey | null>(null);

  const canvases = useRef<HTMLCanvasElement[]>([]);
  // Each call gets an id; only the latest call may update the state.
  const requestId = useRef(0);

  const generate = useCallback(async (file: File, text: string, style: WatermarkStyle) => {
    const id = ++requestId.current;
    setStatus("loading");
    setError(null);
    try {
      const pages = await watermarkDocument(file, text, style);
      if (id !== requestId.current) return;
      canvases.current = pages;
      setApplied({ text, style });
      setStatus("ready");
    } catch (err) {
      if (id !== requestId.current) return;
      console.error(err);
      canvases.current = [];
      setError(err instanceof WatermarkError ? err.key : "error.generic");
      setStatus("error");
    }
  }, []);

  // One canvas per page, for the PDF download.
  const downloadPages = useCallback(() => canvases.current, []);

  return { status, applied, error, generate, downloadPages };
}
