"use client";

import { useCallback, useRef, useState } from "react";
import { watermarkDocument, WatermarkError, stackPages } from "@/lib/watermark";
import type { Watermark, WatermarkStyle } from "@/lib/watermark/style";

const GENERIC_ERROR = "Erreur lors du traitement du fichier. Réessayez avec un autre fichier.";

export type PreviewStatus = "idle" | "loading" | "ready" | "error";

// Holds the watermarked pages for download. The preview itself is drawn by the
// component, from the original file, with the applied watermark (text and style) as an overlay.
export function useWatermarkPreview() {
  const [status, setStatus] = useState<PreviewStatus>("idle");
  const [applied, setApplied] = useState<Watermark | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      setError(err instanceof WatermarkError ? err.message : GENERIC_ERROR);
      setStatus("error");
    }
  }, []);

  // The whole document as one PNG, for download.
  const downloadCanvas = useCallback(
    () => (canvases.current.length ? stackPages(canvases.current) : null),
    []
  );

  return { status, applied, error, generate, downloadCanvas };
}
