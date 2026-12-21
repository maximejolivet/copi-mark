// Placeholders the user can put in the watermark text. Replaced when the watermark is applied.
export type Fields = { nom: string; reference: string };

export const DEFAULT_TEMPLATE = "Dossier - Identité - {date}";

// Replaces {date}, {nom} and {reference}. Other text is kept as typed.
export function fillTemplate(text: string, fields: Fields, today = new Date()): string {
  return text
    .replace(/\{date\}/g, today.toLocaleDateString("fr-FR"))
    .replace(/\{nom\}/g, fields.nom.trim())
    .replace(/\{reference\}/g, fields.reference.trim());
}
