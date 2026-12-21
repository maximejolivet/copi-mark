import { isPdfFile } from "./validate";
import { renderPdfPages } from "./pdf";
import { renderImage } from "./image";
import { contextOf, createCanvas } from "./canvas";
import type { WatermarkStyle } from "./style";

// A user-facing error: its message is shown as is.
export class WatermarkError extends Error {}

// Returns one watermarked canvas per page (an image is a single page).
export async function watermarkDocument(
  file: File,
  text: string,
  style: WatermarkStyle
): Promise<HTMLCanvasElement[]> {
  if (file.type === "application/pdf") {
    if (!(await isPdfFile(file))) {
      throw new WatermarkError(
        "Ce PDF ne peut pas être lu. Essayez-en un autre."
      );
    }
    return renderPdfPages(file, text, style);
  }
  if (file.type === "image/svg+xml") {
    throw new WatermarkError("Les SVG ne sont pas pris en charge. Utilisez PNG, JPEG, WebP ou GIF.");
  }
  if (file.type.startsWith("image/")) {
    return [await renderImage(file, text, style)];
  }
  throw new WatermarkError("Type de fichier non pris en charge. Choisissez une image ou un PDF.");
}

// Pages stacked vertically in one image, for download.
export function stackPages(pages: HTMLCanvasElement[]): HTMLCanvasElement {
  const width = pages[0].width;
  const height = pages.reduce((sum, page) => sum + page.height, 0);
  const canvas = createCanvas(width, height);
  const ctx = contextOf(canvas);
  let y = 0;
  for (const page of pages) {
    ctx.drawImage(page, 0, y);
    y += page.height;
  }
  return canvas;
}
