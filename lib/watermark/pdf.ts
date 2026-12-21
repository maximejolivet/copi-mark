import type { PDFDocumentProxy } from "pdfjs-dist";
import { pdfjs } from "@/lib/pdfjs";
import { drawWatermark } from "./draw";
import { A4_HEIGHT, A4_WIDTH, contextOf, createCanvas } from "./canvas";
import type { WatermarkStyle } from "./style";

const RENDER_SCALE = 1.5;

// One watermarked canvas per page. An unreadable document becomes a single info page.
export async function renderPdfPages(
  file: File,
  text: string,
  style: WatermarkStyle
): Promise<HTMLCanvasElement[]> {
  let task: ReturnType<typeof pdfjs.getDocument>;
  let doc: PDFDocumentProxy;
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    task = pdfjs.getDocument({ data });
    doc = await task.promise;
  } catch {
    return [documentInfoPage(file, text, style)];
  }
  try {
    if (doc.numPages === 0) return [documentInfoPage(file, text, style)];
    const pages: HTMLCanvasElement[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      pages.push(await renderPage(doc, n, text, style));
    }
    return pages;
  } finally {
    // Destroying the loading task also releases the document and its worker resources.
    await task.destroy();
  }
}

async function renderPage(
  doc: PDFDocumentProxy,
  pageNumber: number,
  text: string,
  style: WatermarkStyle
): Promise<HTMLCanvasElement> {
  let canvas: HTMLCanvasElement;
  try {
    const page = await doc.getPage(pageNumber);
    const viewport = page.getViewport({ scale: RENDER_SCALE });
    canvas = createCanvas(viewport.width, viewport.height);
    await page.render({ canvasContext: contextOf(canvas), canvas, viewport }).promise;
  } catch {
    // Keep the page slot so page numbers still match the original document.
    canvas = createCanvas(A4_WIDTH, A4_HEIGHT);
    const ctx = contextOf(canvas);
    ctx.fillStyle = "#666";
    ctx.font = "24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Page ${pageNumber}`, A4_WIDTH / 2, A4_HEIGHT / 2);
    ctx.fillText("(Contenu non lisible)", A4_WIDTH / 2, A4_HEIGHT / 2 + 30);
  }
  drawWatermark(contextOf(canvas), canvas.width, canvas.height, text, style);
  return canvas;
}

function documentInfoPage(file: File, text: string, style: WatermarkStyle): HTMLCanvasElement {
  const canvas = createCanvas(A4_WIDTH, A4_HEIGHT);
  const ctx = contextOf(canvas);
  const sizeMb = (file.size / 1024 / 1024).toFixed(2);
  const lines: [string, number, string, number][] = [
    ["Document PDF", 16, "#333", 100],
    [`Fichier: ${file.name}`, 16, "#333", 130],
    [`Taille: ${sizeMb} MB`, 16, "#333", 160],
    ["Le contenu du PDF ne peut pas être affiché", 14, "#666", 200],
    ["en raison de problèmes de format ou de corruption.", 14, "#666", 220],
    ["Ce document a été traité pour ajouter un filigrane.", 12, "#999", 260],
  ];
  ctx.textAlign = "center";
  for (const [label, size, color, y] of lines) {
    ctx.font = `${size}px sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(label, A4_WIDTH / 2, y);
  }
  drawWatermark(ctx, canvas.width, canvas.height, text, style);
  return canvas;
}
