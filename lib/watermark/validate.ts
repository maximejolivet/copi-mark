// A PDF starts with "%PDF-" and, within its first KB, has basic PDF keywords.
export function looksLikePdf(head: Uint8Array): boolean {
  const text = String.fromCharCode(...head.subarray(0, 1024));
  return text.startsWith("%PDF-") && /obj|xref|trailer/.test(text);
}

export async function isPdfFile(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return looksLikePdf(head);
}
