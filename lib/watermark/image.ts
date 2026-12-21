import { drawWatermark } from "./draw";
import { createCanvas, contextOf } from "./canvas";
import type { WatermarkStyle } from "./style";

export async function renderImage(
  file: File,
  text: string,
  style: WatermarkStyle
): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const canvas = createCanvas(bitmap.width, bitmap.height);
  const ctx = contextOf(canvas);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  drawWatermark(ctx, canvas.width, canvas.height, text, style);
  return canvas;
}
