import { contextOf, createCanvas } from "./canvas";

// Where the signature sits on a page, as fractions of the page size.
// x and y locate its top-left corner, width is its width. Its height follows the image ratio.
export type Placement = { page: number; x: number; y: number; width: number };

// ratio = height / width of the image. The url is an object URL owned by the caller.
export type Signature = { url: string; ratio: number };

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible"));
    img.src = url;
  });
}

// Copies of the pages, with the signature drawn on the placed one. The originals stay
// untouched, so the download can be repeated.
export async function stampPages(
  pages: HTMLCanvasElement[],
  signature: Signature,
  placement: Placement
): Promise<HTMLCanvasElement[]> {
  const img = await loadImage(signature.url);
  return pages.map((page, index) => {
    if (index !== placement.page) return page;
    const copy = createCanvas(page.width, page.height);
    const ctx = contextOf(copy);
    ctx.drawImage(page, 0, 0);
    const width = placement.width * page.width;
    ctx.drawImage(img, placement.x * page.width, placement.y * page.height, width, width * signature.ratio);
    return copy;
  });
}

// Crops the drawn ink to its bounding box and returns it as a transparent PNG.
// Null when nothing is drawn.
export function exportSignature(pad: HTMLCanvasElement): Promise<Signature | null> {
  const { data } = contextOf(pad).getImageData(0, 0, pad.width, pad.height);
  let left = pad.width;
  let top = pad.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < pad.height; y++) {
    for (let x = 0; x < pad.width; x++) {
      if (data[(y * pad.width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return Promise.resolve(null);

  const width = right - left + 1;
  const height = bottom - top + 1;
  // A plain canvas, not createCanvas: that one fills white, and the signature must stay transparent.
  const crop = document.createElement("canvas");
  crop.width = width;
  crop.height = height;
  contextOf(crop).drawImage(pad, left, top, width, height, 0, 0, width, height);
  return new Promise((resolve, reject) =>
    crop.toBlob((blob) => {
      if (!blob) return reject(new Error("Export de la signature impossible"));
      resolve({ url: URL.createObjectURL(blob), ratio: height / width });
    }, "image/png")
  );
}
