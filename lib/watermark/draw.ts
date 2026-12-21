import { spacing, type WatermarkStyle } from "./style";

const FONT_SIZE = 28; // px on a canvas rendered at the reference scale

const NOISE_AMPLITUDE = 6; // ± levels per colour channel, invisible to the eye

// Tiles `text` diagonally over the whole page, the same way for PDF pages and images.
// Each row starts at a random offset and light noise covers the page, so the text
// does not form a regular grid that is easy to separate from the content.
// shortcut: download only, the on-screen preview keeps the regular tiling; mirror this there if the preview must match.
export function drawWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  style: WatermarkStyle
): void {
  if (text !== "") {
    const gap = spacing(style.density);
    ctx.save();
    ctx.font = `${FONT_SIZE}px monospace`;
    ctx.fillStyle = style.color;
    ctx.globalAlpha = style.opacity;

    ctx.translate(width / 2, height / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.translate(-width / 2, -height / 2);

    const stepX = ctx.measureText(text).width * gap.x;
    for (let y = -height; y < height * 2; y += gap.y) {
      const offset = Math.random() * stepX;
      for (let x = -width + offset; x < width * 2; x += stepX) {
        ctx.fillText(text, x, y);
      }
    }
    ctx.restore();
  }
  addNoise(ctx, width, height);
}

function addNoise(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const value = data[i + c] + (Math.random() * 2 - 1) * NOISE_AMPLITUDE;
      data[i + c] = Math.min(255, Math.max(0, value));
    }
  }
  ctx.putImageData(image, 0, 0);
}
