import { spacing, type WatermarkStyle } from "./style";

const FONT_SIZE = 28; // px on a canvas rendered at the reference scale

// Tiles `text` diagonally over the whole page, the same way for PDF pages and images.
export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  style: WatermarkStyle
): void {
  if (text === "") return;
  const gap = spacing(style.density);
  ctx.save();
  ctx.font = `${FONT_SIZE}px monospace`;
  ctx.fillStyle = style.color;
  ctx.globalAlpha = style.opacity;

  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 4);
  ctx.translate(-width / 2, -height / 2);

  const stepX = ctx.measureText(text).width * gap.x;
  for (let x = -width; x < width * 2; x += stepX) {
    for (let y = -height; y < height * 2; y += gap.y) {
      ctx.fillText(text, x, y);
    }
  }
  ctx.restore();
}
