export const A4_WIDTH = 595; // A4 at 72 DPI
export const A4_HEIGHT = 842;

// Blank white canvas, so transparent areas of pages never show through.
export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = contextOf(canvas);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  return canvas;
}

export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible dans ce navigateur");
  return ctx;
}
