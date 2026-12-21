// One PDF page per canvas. Each page holds a JPEG, which every PDF reader decodes natively,
// so no PDF library is needed. A canvas pixel is one PDF point.

const encoder = new TextEncoder();

function jpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      async (blob) => {
        if (!blob) return reject(new Error("Export JPEG impossible"));
        resolve(new Uint8Array(await blob.arrayBuffer()));
      },
      "image/jpeg",
      0.92
    )
  );
}

export async function buildPdf(pages: HTMLCanvasElement[]): Promise<Blob> {
  const images = await Promise.all(pages.map(jpegBytes));
  const count = pages.length;
  // Object 1: catalog. Object 2: page tree. Then three objects per page: page, content, image.
  const pageId = (i: number) => 3 + 3 * i;
  const objectCount = 2 + 3 * count;

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (id: number, ...chunks: (string | Uint8Array)[]) => {
    offsets[id] = size;
    push(`${id} 0 obj\n`);
    chunks.forEach(push);
    push("\nendobj\n");
  };

  push("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const kids = pages.map((_, i) => `${pageId(i)} 0 R`).join(" ");
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${count} >>`);

  pages.forEach((page, i) => {
    const { width: w, height: h } = page;
    const [pageObj, contentObj, imageObj] = [pageId(i), pageId(i) + 1, pageId(i) + 2];
    object(
      pageObj,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] ` +
        `/Resources << /XObject << /Im${i} ${imageObj} 0 R >> >> /Contents ${contentObj} 0 R >>`
    );
    const content = `q ${w} 0 0 ${h} 0 0 cm /Im${i} Do Q\n`;
    object(contentObj, `<< /Length ${content.length} >>\nstream\n${content}endstream`);
    object(
      imageObj,
      `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB ` +
        `/BitsPerComponent 8 /Filter /DCTDecode /Length ${images[i].length} >>\nstream\n`,
      images[i],
      "\nendstream"
    );
  });

  const xrefOffset = size;
  push(`xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= objectCount; id++) {
    push(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  push(`trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
