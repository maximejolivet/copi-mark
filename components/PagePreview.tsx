"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Document, Page } from "react-pdf";
import "@/lib/pdfjs";
import type { PreviewStatus } from "@/hooks/useWatermarkPreview";
import { spacing, type Watermark } from "@/lib/watermark/style";
import type { Placement, Signature } from "@/lib/watermark/sign";

// Canvas width of the downloaded pages, used to scale the overlay the same way.
const REFERENCE_WIDTH = 893;
const MAX_PAGE_WIDTH = 720;

type Props = {
  file: File | null;
  imageUrl: string | null;
  status: PreviewStatus;
  watermark: Watermark | null;
  signature: Signature | null;
  placement: Placement;
  onPlace: (x: number, y: number) => void;
  pageIndex: number;
  onPageCount: (count: number) => void;
  onPageChange: (index: number) => void;
  pageCount: number;
  onChooseDocument: () => void;
  onDownload: () => void;
};

export default function PagePreview({
  file,
  imageUrl,
  status,
  watermark,
  signature,
  placement,
  onPlace,
  pageIndex,
  onPageCount,
  onPageChange,
  pageCount,
  onChooseDocument,
  onDownload,
}: Props) {
  const [frameRef, frame] = useElementSize<HTMLDivElement>();
  const [zoom, setZoom] = useState(1); // 1 = fit to the frame width
  const visible = file !== null && status !== "error";
  const overlay = status === "ready" ? watermark : null;
  const isPdf = file?.type === "application/pdf";
  const pageWidth = Math.min(Math.max(frame.width, 0), MAX_PAGE_WIDTH) * zoom;

  // The signature shows on the page it was placed on. A click on a page moves it there,
  // keeping the whole image inside the page.
  const stamp: ReactNode =
    signature && placement.page === pageIndex ? (
      // eslint-disable-next-line @next/next/no-img-element -- local blob URL
      <img
        src={signature.url}
        alt="Signature"
        className="pointer-events-none absolute"
        style={{ left: `${placement.x * 100}%`, top: `${placement.y * 100}%`, width: `${placement.width * 100}%` }}
      />
    ) : null;
  const place = signature
    ? (e: MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const height = (placement.width * signature.ratio * rect.width) / rect.height;
        onPlace(
          clamp((e.clientX - rect.left) / rect.width, 0, 1 - placement.width),
          clamp((e.clientY - rect.top) / rect.height, 0, 1 - height)
        );
      }
    : undefined;

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <div>
        {pageCount > 1 && (
          <nav aria-label="Pages du document" className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onPageChange(pageIndex - 1)}
              disabled={pageIndex === 0}
              className="min-h-11 px-3 text-fg underline underline-offset-4 disabled:text-muted disabled:no-underline"
            >
              Page précédente
            </button>
            <p className="text-sm tabular-nums text-muted" aria-live="polite">
              Page {pageIndex + 1} sur {pageCount}
            </p>
            <button
              type="button"
              onClick={() => onPageChange(pageIndex + 1)}
              disabled={pageIndex === pageCount - 1}
              className="min-h-11 px-3 text-fg underline underline-offset-4 disabled:text-muted disabled:no-underline"
            >
              Page suivante
            </button>
          </nav>
        )}
        </div>
        {status === "ready" && (
          <div>
            <button
              type="button"
              onClick={onDownload}
              className="min-h-11 rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover"
            >
              Télécharger en PDF
            </button>
          </div>
        )}
      </div>

      <div
        ref={frameRef}
        className="flex min-h-[14rem] w-full items-center justify-center overflow-auto rounded-2xl border border-line bg-surface p-4 md:min-h-[28rem]"
      >
        {visible && isPdf && pageWidth > 0 && (
          <Document
            file={file}
            onLoadSuccess={({ numPages }) => onPageCount(numPages)}
            loading={<p className="text-muted">Chargement de l&apos;aperçu…</p>}
            error={<p className="text-danger">Aperçu impossible pour ce PDF. Essayez un autre fichier.</p>}
          >
            <Sheet
              watermark={overlay}
              stamp={stamp}
              onClick={place}
              label={`Page ${pageIndex + 1} sur ${pageCount} du document, avec filigrane`}
            >
              <Page
                pageNumber={pageIndex + 1}
                width={pageWidth}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Sheet>
          </Document>
        )}

        {visible && imageUrl && file?.type.startsWith("image/") && (
          <Sheet watermark={overlay} stamp={stamp} onClick={place}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
            <img
              src={imageUrl}
              alt={`Aperçu du document avec filigrane`}
              className="block max-h-[60vh] max-w-full object-contain shadow-sm md:max-h-[70vh]"
            />
          </Sheet>
        )}

        {!visible && (
          <button
            type="button"
            onClick={onChooseDocument}
            className="px-6 py-10 text-muted hover:text-fg"
          >
            Choisissez un document pour voir l&apos;aperçu
          </button>
        )}
        {visible && status === "loading" && <span role="status" className="sr-only">Filigrane en cours</span>}
      </div>

      {visible && isPdf && (
        <div role="toolbar" aria-label="Affichage de l'aperçu" className="flex flex-wrap items-center justify-end gap-2 text-sm">
          <button
            type="button"
            aria-label="Zoom arrière"
            onClick={() => setZoom((z) => Math.max(0.5, round(z - 0.25)))}
            disabled={zoom <= 0.5}
            className="min-h-11 min-w-11 rounded-lg border border-field px-3 text-fg hover:border-fg disabled:text-muted"
          >
            −
          </button>
          <span className="w-14 text-center tabular-nums text-muted" aria-live="polite">
            {Math.round(zoom * 100)} %
          </span>
          <button
            type="button"
            aria-label="Zoom avant"
            onClick={() => setZoom((z) => Math.min(2, round(z + 0.25)))}
            disabled={zoom >= 2}
            className="min-h-11 min-w-11 rounded-lg border border-field px-3 text-fg hover:border-fg disabled:text-muted"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            className="min-h-11 px-3 text-fg underline underline-offset-4 disabled:text-muted disabled:no-underline"
          >
            Ajuster à la largeur
          </button>
        </div>
      )}
    </div>
  );
}

// A page with the watermark drawn on top. The overlay follows the page size.
function Sheet({
  watermark,
  stamp,
  onClick,
  label,
  children,
}: {
  watermark: Watermark | null;
  stamp?: ReactNode;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
  label?: string;
  children: ReactNode;
}) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`relative m-auto${onClick ? " cursor-crosshair" : ""}`}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {children}
      {watermark?.text && size.width > 0 && (
        <WatermarkOverlay watermark={watermark} width={size.width} height={size.height} />
      )}
      {stamp}
    </div>
  );
}

function WatermarkOverlay({ watermark, width, height }: { watermark: Watermark; width: number; height: number }) {
  const id = `wm-${useId().replace(/:/g, "")}`;
  const { text, style } = watermark;
  const k = width / REFERENCE_WIDTH;
  const fontSize = 28 * k;
  const gap = spacing(style.density);
  const tileWidth = fontSize * 0.6 * text.length * gap.x; // monospace glyph ≈ 0.6 em
  const tileHeight = gap.y * k;
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0" width={width} height={height}>
      <defs>
        <pattern
          id={id}
          width={tileWidth}
          height={tileHeight}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <text x={0} y={fontSize} fill={style.color} fillOpacity={style.opacity} fontFamily="monospace" fontSize={fontSize}>
            {text}
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}
