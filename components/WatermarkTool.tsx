"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import dynamic from "next/dynamic";
import { saveAs } from "file-saver";
import DocumentPicker from "@/components/DocumentPicker";
import WatermarkForm from "@/components/WatermarkForm";
import { useWatermarkPreview } from "@/hooks/useWatermarkPreview";
import SignaturePanel from "@/components/SignaturePanel";
import { DEFAULT_STYLE, type WatermarkStyle } from "@/lib/watermark/style";
import { buildPdf } from "@/lib/watermark/export";
import { stampPages, type Placement, type Signature } from "@/lib/watermark/sign";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/lib/i18n/locale";
import type { MessageKey } from "@/lib/i18n/messages";

// The preview uses pdf.js and browser-only APIs, so it is rendered on the client only.
const PagePreview = dynamic(() => import("@/components/PagePreview"), {
  ssr: false,
  // Same frame as the real preview, so the layout does not jump when it loads.
  loading: () => <div className="min-h-56 w-full rounded-3xl bg-desk md:min-h-112" />,
});

// Used as the starting text and when the field is empty: today's date, in French format.
const defaultText = () => `Dossier - Identité - ${new Date().toLocaleDateString("fr-FR")}`;
const AUTO_PREVIEW_DELAY_MS = 400;

const textOrDefault = (value: string) => value || defaultText();

const TABS = [
  { id: "filigrane", label: "tab.watermark" },
  { id: "signature", label: "tab.signature" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function WatermarkTool() {
  const { t } = useLocale();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("filigrane");
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState(defaultText);
  const [style, setStyle] = useState<WatermarkStyle>(DEFAULT_STYLE);
  const [autoPreview, setAutoPreview] = useState(true);
  const [pageCount, setPageCount] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const { status, applied, error, generate, downloadPages } = useWatermarkPreview();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [placement, setPlacement] = useState<Placement>({ page: 0, x: 0.6, y: 0.75, width: 0.25 });
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Free each image URL when it is replaced, and the last one on unmount.
  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  // Same for the signature image, which is replaced on each drawing.
  useEffect(() => () => {
    if (signature) URL.revokeObjectURL(signature.url);
  }, [signature]);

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
    setPlacement((p) => ({ ...p, page: 0 }));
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

  const placeSignature = (x: number, y: number) => setPlacement((p) => ({ ...p, page: pageIndex, x, y }));

  const changeSignatureWidth = (width: number) => setPlacement((p) => ({ ...p, width }));

  const download = async () => {
    if (!file) return;
    let pages = downloadPages();
    if (pages.length === 0) return;
    if (signature) pages = await stampPages(pages, signature, placement);
    saveAs(await buildPdf(pages), `${file.name.replace(/\.[^.]+$/, "")}-filigrané.pdf`);
  };

  return (
    <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-5 py-6 md:grid-cols-[1fr_18rem] md:gap-10 md:py-12">
      <section
        aria-label={t("preview.label")}
        onDragOver={(e: DragEvent<HTMLElement>) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e: DragEvent<HTMLElement>) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files[0];
          if (dropped) pickFile(dropped);
        }}
        className={`order-2 min-w-0 rounded-3xl md:order-1 ${dragging ? "ring-2 ring-brand ring-offset-4 ring-offset-canvas" : ""}`}
      >
        <PagePreview
          file={file}
          imageUrl={imageUrl}
          status={status}
          dragging={dragging}
          watermark={applied}
          signature={signature}
          placement={placement}
          onPlace={placeSignature}
          pageIndex={pageIndex}
          pageCount={pageCount}
          onPageCount={setPageCount}
          onPageChange={setPageIndex}
          onChooseDocument={() => inputRef.current?.click()}
          onDownload={download}
        />
      </section>

      <aside className="order-1 flex flex-col gap-8 rounded-3xl border border-line bg-surface p-5 md:order-2 md:sticky md:top-8">
        <DocumentPicker inputRef={inputRef} onPick={pickFile} />
        <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="flex flex-col gap-6">
          <TabsList variant="line" aria-label={t("tabs.label")} className="grid w-full grid-cols-2 gap-0 rounded-none border-b border-line p-0 group-data-horizontal/tabs:h-auto">
            {TABS.map(({ id, label }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="h-11 rounded-none px-3 text-sm font-semibold text-soft group-data-horizontal/tabs:after:bottom-[-2px] after:bg-brand data-active:text-fg"
              >
                {t(label as MessageKey)}
              </TabsTrigger>
            ))}
          </TabsList>
          {/* Both panels stay mounted, so the drawn signature survives a tab switch. */}
          <TabsContent value="filigrane" keepMounted>
            <WatermarkForm
              text={text}
              onTextChange={changeText}
              style={style}
              onStyleChange={changeStyle}
              autoPreview={autoPreview}
              onAutoPreviewChange={changeAutoPreview}
              onApply={applyNow}
            />
          </TabsContent>
          <TabsContent value="signature" keepMounted>
            <SignaturePanel
              signature={signature}
              onSignature={setSignature}
              width={placement.width}
              onWidthChange={changeSignatureWidth}
            />
          </TabsContent>
        </Tabs>
        {error && (
          <p role="alert" className="border-l-2 border-brand pl-3 text-sm text-danger">
            {t(error)}
          </p>
        )}
        <p className="border-l-2 border-line pl-3 text-sm text-soft">{t("note.local")}</p>
      </aside>
    </main>
  );
}
