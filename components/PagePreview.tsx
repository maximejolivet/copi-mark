"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Document, Page } from "react-pdf";
import "@/lib/pdfjs";
import type { PreviewStatus } from "@/hooks/useWatermarkPreview";
import { useLocale } from "@/lib/i18n/locale";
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
  dragging?: boolean; // a file is held over the page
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
  dragging,
}: Props) {
  const { t } = useLocale();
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
        alt={t("sig.alt")}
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
          <nav aria-label={t("pages.nav")} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onPageChange(pageIndex - 1)}
              disabled={pageIndex === 0}
              className="min-h-11 px-3 text-fg underline underline-offset-4 disabled:text-soft disabled:no-underline"
            >
              {t("pages.prev")}
            </button>
            <p className="text-sm tabular-nums text-soft" aria-live="polite">
              {t("pages.count", { page: pageIndex + 1, total: pageCount })}
            </p>
            <button
              type="button"
              onClick={() => onPageChange(pageIndex + 1)}
              disabled={pageIndex === pageCount - 1}
              className="min-h-11 px-3 text-fg underline underline-offset-4 disabled:text-soft disabled:no-underline"
            >
              {t("pages.next")}
            </button>
          </nav>
        )}
        </div>
        {status === "ready" && (
          <div>
            <button
              type="button"
              onClick={onDownload}
              className="cta-press min-h-14 rounded-full bg-brand px-7 py-3 font-semibold text-white hover:bg-brand-hover"
            >
              {t("download")}
            </button>
          </div>
        )}
      </div>

      <div
        ref={frameRef}
        className="relative flex min-h-56 w-full items-center justify-center overflow-auto rounded-3xl bg-desk p-4 md:min-h-112"
      >
        {visible && isPdf && (
          <div
            role="toolbar"
            aria-label={t("zoom.toolbar")}
            className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full border border-line bg-surface p-1 text-sm"
          >
            <button
              type="button"
              aria-label={t("zoom.out")}
              onClick={() => setZoom((z) => Math.max(0.5, round(z - 0.25)))}
              disabled={zoom <= 0.5}
              className="flex size-11 items-center justify-center rounded-full text-lg font-semibold text-fg hover:bg-muted disabled:text-soft disabled:hover:bg-transparent"
            >
              −
            </button>
            <span className="w-14 text-center font-semibold tabular-nums text-fg" aria-live="polite">
              {Math.round(zoom * 100)} %
            </span>
            <button
              type="button"
              aria-label={t("zoom.in")}
              onClick={() => setZoom((z) => Math.min(2, round(z + 0.25)))}
              disabled={zoom >= 2}
              className="flex size-11 items-center justify-center rounded-full text-lg font-semibold text-fg hover:bg-muted disabled:text-soft disabled:hover:bg-transparent"
            >
              +
            </button>
            <button
              type="button"
              aria-label={t("zoom.fit")}
              onClick={() => setZoom(1)}
              disabled={zoom === 1}
              className="ml-1 flex h-11 items-center rounded-full bg-muted px-4 font-semibold text-fg hover:bg-line disabled:text-soft disabled:hover:bg-muted"
            >
              {t("zoom.fitShort")}
            </button>
          </div>
        )}
        {visible && isPdf && pageWidth > 0 && (
          <Document
            file={file}
            onLoadSuccess={({ numPages }) => onPageCount(numPages)}
            loading={<p className="text-soft">{t("preview.loading")}</p>}
            error={<p className="text-danger">{t("preview.error")}</p>}
          >
            <Sheet
              watermark={overlay}
              stamp={stamp}
              onClick={place}
              label={t("pages.label", { page: pageIndex + 1, total: pageCount })}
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
              alt={t("preview.imageAlt")}
              className="block max-h-[60vh] max-w-full object-contain shadow-sm md:max-h-[70vh]"
            />
          </Sheet>
        )}

        {!visible && (
          <button
            type="button"
            onClick={onChooseDocument}
            data-dragging={dragging || undefined}
            className="group flex w-full flex-col items-center gap-6 rounded-3xl border-2 border-dashed border-field bg-surface px-6 py-14 text-center transition-colors hover:border-fg"
          >
            {/* An empty sheet already carries the mark the tool will stamp on the document. */}
            <span aria-hidden="true" className="drop-sheet relative block aspect-[1/1.414] w-40 overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_var(--color-line)] md:w-48">
              <svg className="absolute inset-0 size-full" viewBox="0 0 200 283" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <pattern id="drop-mark" width="110" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
                    <text x="6" y="46" fontSize="15" fontWeight="700" fill="#7c8493" fillOpacity="0.4">{t("drop.mark")}</text>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#drop-mark)" />
              </svg>
              <span className="absolute inset-x-6 top-8 flex flex-col gap-2.5">
                <span className="h-2 rounded-full bg-line" />
                <span className="h-2 rounded-full bg-line" />
                <span className="h-2 w-2/3 rounded-full bg-line" />
              </span>
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="text-lg font-bold text-fg">{t("drop.title")}</span>
              <span className="text-sm text-soft">{t("drop.hint")}</span>
            </span>
          </button>
        )}
        {visible && status === "loading" && <span role="status" className="sr-only">{t("preview.busy")}</span>}
      </div>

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
  // Mounts with each finished preview, so the stamp plays again on every new watermark.
  return (
    <svg aria-hidden className="watermark-stamp pointer-events-none absolute inset-0" width={width} height={height}>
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
