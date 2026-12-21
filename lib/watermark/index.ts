import { isPdfFile } from "./validate";
import { renderPdfPages } from "./pdf";
import { renderImage } from "./image";
import type { WatermarkStyle } from "./style";
import type { MessageKey } from "@/lib/i18n/messages";

// A user-facing error: the key of its message, translated where it is shown.
export class WatermarkError extends Error {
  constructor(readonly key: MessageKey) {
    super(key);
  }
}

// Returns one watermarked canvas per page (an image is a single page).
export async function watermarkDocument(
  file: File,
  text: string,
  style: WatermarkStyle
): Promise<HTMLCanvasElement[]> {
  if (file.type === "application/pdf") {
    if (!(await isPdfFile(file))) {
      throw new WatermarkError("error.pdf");
    }
    return renderPdfPages(file, text, style);
  }
  if (file.type === "image/svg+xml") {
    throw new WatermarkError("error.svg");
  }
  if (file.type.startsWith("image/")) {
    return [await renderImage(file, text, style)];
  }
  throw new WatermarkError("error.type");
}
