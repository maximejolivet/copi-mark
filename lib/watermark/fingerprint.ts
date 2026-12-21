import { contextOf, createCanvas } from "./canvas";

// Short SHA-256 of the original file, computed in the browser. Printed on the last page, so a copy
// can be traced back to the file it came from. Nothing is sent anywhere.
// Empty when the browser has no crypto.subtle (it needs HTTPS or localhost): the code is then left off.
export async function fingerprint(file: File): Promise<string> {
  if (!globalThis.crypto?.subtle) return "";
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 16).toUpperCase();
}

// Copies of the pages, with the code written in the bottom-left corner of the last one.
export function withFingerprint(pages: HTMLCanvasElement[], code: string): HTMLCanvasElement[] {
  if (code === "" || pages.length === 0) return pages;
  const last = pages[pages.length - 1];
  const copy = createCanvas(last.width, last.height);
  const ctx = contextOf(copy);
  ctx.drawImage(last, 0, 0);
  ctx.font = `${Math.max(9, last.width / 80)}px monospace`;
  ctx.fillStyle = "#555555";
  ctx.fillText(`SHA-256 ${code}`, last.width * 0.03, last.height - last.width * 0.02);
  return [...pages.slice(0, -1), copy];
}
