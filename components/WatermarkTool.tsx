"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { saveAs } from "file-saver";
import DocumentPicker from "@/components/DocumentPicker";
import WatermarkForm from "@/components/WatermarkForm";
import { useWatermarkPreview } from "@/hooks/useWatermarkPreview";
import { DEFAULT_STYLE, type WatermarkStyle } from "@/lib/watermark/style";

// The preview uses pdf.js and browser-only APIs, so it is rendered on the client only.
const PagePreview = dynamic(() => import("@/components/PagePreview"), {
  ssr: false,
  // Same frame as the real preview, so the layout does not jump when it loads.
  loading: () => <div className="min-h-[14rem] w-full border border-line bg-surface md:min-h-[28rem]" />,
});

// Used as the starting text and when the field is empty: today's date, in French format.
const defaultText = () => `Dossier - Identité - ${new Date().toLocaleDateString("fr-FR")}`;
const AUTO_PREVIEW_DELAY_MS = 400;

const textOrDefault = (value: string) => value || defaultText();

export default function WatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState(defaultText);
  const [style, setStyle] = useState<WatermarkStyle>(DEFAULT_STYLE);
  const [autoPreview, setAutoPreview] = useState(true);
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const { status, applied, error, generate, downloadCanvas } = useWatermarkPreview();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Free each image URL when it is replaced, and the last one on unmount.
  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  // Drop a pending auto-preview when the tool unmounts.
  useEffect(() => () => clearTimeout(timer.current), []);

  const schedulePreview = (target: File, value: string, look: WatermarkStyle) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => generate(target, textOrDefault(value), look), AUTO_PREVIEW_DELAY_MS);
  };

  const pickFile = (picked: File) => {
    setImageUrl(picked.type.startsWith("image/") ? URL.createObjectURL(picked) : null);
    setFile(picked);
    setPageCount(0);
    setPageIndex(0);
    clearTimeout(timer.current);
    generate(picked, textOrDefault(text), style);
  };

  const changeText = (value: string) => {
    setText(value);
    if (autoPreview && file) schedulePreview(file, value, style);
  };

  const changeStyle = (next: WatermarkStyle) => {
    setStyle(next);
    if (autoPreview && file) schedulePreview(file, text, next);
  };

  const changeAutoPreview = (enabled: boolean) => {
    setAutoPreview(enabled);
    if (enabled && file) schedulePreview(file, text, style);
  };

  const applyNow = () => {
    if (!file) return;
    clearTimeout(timer.current);
    generate(file, textOrDefault(text), style);
  };

  const download = () => {
    const canvas = downloadCanvas();
    if (!file || !canvas) return;
    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, `${file.name.replace(/\.[^.]+$/, "")}-filigrané.png`);
    }, "image/png");
  };

  return (
    <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-5 py-6 md:grid-cols-[1fr_18rem] md:gap-10 md:py-12">
      <section aria-label="Aperçu" className="order-2 min-w-0 md:order-1">
        <PagePreview
          file={file}
          imageUrl={imageUrl}
          status={status}
          watermark={applied}
          pageIndex={pageIndex}
          pageCount={pageCount}
          onPageCount={setPageCount}
          onPageChange={setPageIndex}
          onChooseDocument={() => inputRef.current?.click()}
          onDownload={download}
        />
      </section>

      <aside className="order-1 flex flex-col gap-8 md:order-2 md:sticky md:top-8">
        <DocumentPicker inputRef={inputRef} onPick={pickFile} />
        <WatermarkForm
          text={text}
          onTextChange={changeText}
          style={style}
          onStyleChange={changeStyle}
          autoPreview={autoPreview}
          onAutoPreviewChange={changeAutoPreview}
          onApply={applyNow}
        />
        {error && (
          <p role="alert" className="border-l-2 border-accent pl-3 text-sm text-danger">
            {error}
          </p>
        )}
        <p className="border-l-2 border-line pl-3 text-sm text-muted">
          Le rendu se fait dans votre navigateur. Votre document ne quitte
          jamais votre appareil.
        </p>
      </aside>
    </main>
  );
}
