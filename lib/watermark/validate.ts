// The PDF header may follow junk bytes, but must appear in the first KB (PDF spec).
export function looksLikePdf(head: Uint8Array): boolean {
  const text = String.fromCharCode(...head.subarray(0, 1024));
  return text.includes("%PDF-") && /obj|xref|trailer/.test(text);
}

export async function isPdfFile(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return looksLikePdf(head);
}
