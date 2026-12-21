"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import dynamic from "next/dynamic";
import { saveAs } from "file-saver";
import { zipSync } from "fflate";
import DocumentPicker from "@/components/DocumentPicker";
import WatermarkForm from "@/components/WatermarkForm";
import { useWatermarkPreview } from "@/hooks/useWatermarkPreview";
import SignaturePanel from "@/components/SignaturePanel";
import { DEFAULT_STYLE, type WatermarkStyle } from "@/lib/watermark/style";
import { buildPdf } from "@/lib/watermark/export";
import { watermarkDocument } from "@/lib/watermark";
import { stampPages, type Placement, type Signature } from "@/lib/watermark/sign";
import { fingerprint, withFingerprint } from "@/lib/watermark/fingerprint";
import { DEFAULT_TEMPLATE, fillTemplate, type Fields } from "@/lib/watermark/template";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/lib/i18n/locale";
import type { MessageKey } from "@/lib/i18n/messages";

// The preview uses pdf.js and browser-only APIs, so it is rendered on the client only.
const PagePreview = dynamic(() => import("@/components/PagePreview"), {
  ssr: false,
  // Same frame as the real preview, so the layout does not jump when it loads.
  loading: () => <div className="min-h-56 w-full rounded-3xl bg-desk md:min-h-112" />,
});

const AUTO_PREVIEW_DELAY_MS = 400;

// The text with its placeholders filled in. An empty text falls back to the default template.
const resolveText = (value: string, fields: Fields) => fillTemplate(value || DEFAULT_TEMPLATE, fields);

// Two files with the same name get a number, so none overwrites another in the archive.
const uniqueName = (name: string, taken: Set<string>) => {
  let candidate = name;
  for (let n = 2; taken.has(candidate); n++) candidate = name.replace(/\.pdf$/, `-${n}.pdf`);
  return candidate;
};

const baseName = (name: string) => name.replace(/\.[^.]+$/, "");

// Archive entry names without accents: some unzip tools mis-read UTF-8 names inside a ZIP.
const asciiName = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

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
  const [batch, setBatch] = useState<File[]>([]);
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchError, setBatchError] = useState<MessageKey | null>(null);
  const [text, setText] = useState(DEFAULT_TEMPLATE);
  const [fields, setFields] = useState<Fields>({ nom: "", reference: "" });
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

  const schedulePreview = (target: File, value: string, look: WatermarkStyle, values: Fields) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => generate(target, resolveText(value, values), look), AUTO_PREVIEW_DELAY_MS);
  };

  const pickFile = (picked: File) => {
    setImageUrl(picked.type.startsWith("image/") ? URL.createObjectURL(picked) : null);
    setFile(picked);
    setPageCount(0);
    setPageIndex(0);
    setPlacement((p) => ({ ...p, page: 0 }));
    clearTimeout(timer.current);
    generate(picked, resolveText(text, fields), style);
  };

  // One file shows in the preview; several form a batch, downloaded together.
  const pickFiles = (picked: File[]) => {
    setBatch(picked.length > 1 ? picked : []);
    setBatchError(null);
    if (picked[0]) pickFile(picked[0]);
  };

  const changeText = (value: string) => {
    setText(value);
    if (autoPreview && file) schedulePreview(file, value, style, fields);
  };

  const changeFields = (next: Fields) => {
    setFields(next);
    if (autoPreview && file) schedulePreview(file, text, style, next);
  };

  const changeStyle = (next: WatermarkStyle) => {
    setStyle(next);
    if (autoPreview && file) schedulePreview(file, text, next, fields);
  };

  const changeAutoPreview = (enabled: boolean) => {
    setAutoPreview(enabled);
    if (enabled && file) schedulePreview(file, text, style, fields);
  };

  const applyNow = () => {
    if (!file) return;
    clearTimeout(timer.current);
    generate(file, resolveText(text, fields), style);
  };

  const placeSignature = (x: number, y: number) => setPlacement((p) => ({ ...p, page: pageIndex, x, y }));

  const changeSignatureWidth = (width: number) => setPlacement((p) => ({ ...p, width }));

  // Signature and fingerprint are added to the pages of one source file, then it becomes a PDF.
  const finish = async (source: File, pages: HTMLCanvasElement[]): Promise<Blob> => {
    const code = await fingerprint(source);
    const signed = signature ? await stampPages(pages, signature, placement) : pages;
    return buildPdf(withFingerprint(signed, code));
  };

  const download = async () => {
    if (!file) return;
    if (batch.length > 1) return downloadBatch();
    const pages = downloadPages();
    if (pages.length === 0) return;
    saveAs(await finish(file, pages), `${baseName(file.name)}-filigrané.pdf`);
  };

  const downloadBatch = async () => {
    setBatchBusy(true);
    setBatchError(null);
    try {
      const entries: Record<string, Uint8Array> = {};
      const names = new Set<string>();
      for (const source of batch) {
        const pages = await watermarkDocument(source, resolveText(text, fields), style);
        const pdf = await finish(source, pages);
        const name = uniqueName(asciiName(`${baseName(source.name)}-filigrané.pdf`), names);
        names.add(name);
        entries[name] = new Uint8Array(await pdf.arrayBuffer());
      }
      saveAs(new Blob([zipSync(entries) as BlobPart], { type: "application/zip" }), "garde-copie-lot.zip");
    } catch (err) {
      console.error(err);
      setBatchError("error.generic");
    } finally {
      setBatchBusy(false);
    }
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
          const dropped = Array.from(e.dataTransfer.files);
          if (dropped.length > 0) pickFiles(dropped);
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
        <DocumentPicker inputRef={inputRef} onPick={pickFiles} />
        {batch.length > 1 && (
          <p className="border-l-2 border-brand pl-3 text-sm text-soft" aria-live="polite">
            {batchBusy ? t("batch.busy") : t("batch.info", { n: batch.length })}
          </p>
        )}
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
              fields={fields}
              onFieldsChange={changeFields}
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
        {(error || batchError) && (
          <p role="alert" className="border-l-2 border-brand pl-3 text-sm text-danger">
            {t(batchError ?? error ?? "error.generic")}
          </p>
        )}
        <p className="border-l-2 border-line pl-3 text-sm text-soft">{t("note.local")}</p>
      </aside>
    </main>
  );
}
