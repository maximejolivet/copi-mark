"use client";

import { DENSITY_LABELS, type WatermarkStyle } from "@/lib/watermark/style";

type Props = {
  text: string;
  onTextChange: (text: string) => void;
  style: WatermarkStyle;
  onStyleChange: (style: WatermarkStyle) => void;
  autoPreview: boolean;
  onAutoPreviewChange: (enabled: boolean) => void;
  onApply: () => void;
};

export default function WatermarkForm({
  text,
  onTextChange,
  style,
  onStyleChange,
  autoPreview,
  onAutoPreviewChange,
  onApply,
}: Props) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="watermark-text" className="text-sm font-medium">
        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-md bg-surface text-xs tabular-nums text-fg">2</span>
        Texte du filigrane
      </label>
      <input
        id="watermark-text"
        type="text"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        className="w-full rounded-lg border border-field bg-surface px-3 py-2.5 text-fg placeholder:text-muted focus:border-fg"
        placeholder="Dossier - Identité - JJ/MM/AAAA"
      />
      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <label className="flex items-center justify-between text-sm">
          Couleur
          <input
            type="color"
            value={style.color}
            onChange={(e) => onStyleChange({ ...style, color: e.target.value })}
            className="h-11 w-12 cursor-pointer rounded border border-field bg-surface p-0.5"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="flex justify-between">
            Opacité <span className="tabular-nums text-muted">{Math.round(style.opacity * 100)} %</span>
          </span>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={Math.round(style.opacity * 100)}
            onChange={(e) => onStyleChange({ ...style, opacity: Number(e.target.value) / 100 })}
            className="h-11 accent-accent"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="flex justify-between">
            Répétition <span className="text-muted">{DENSITY_LABELS[style.density - 1]}</span>
          </span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={style.density}
            onChange={(e) => onStyleChange({ ...style, density: Number(e.target.value) })}
            className="h-11 accent-accent"
          />
        </label>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={autoPreview}
          onChange={(e) => onAutoPreviewChange(e.target.checked)}
          className="size-4 accent-accent"
        />
        Aperçu automatique
      </label>
      {!autoPreview && (
        <button
          type="button"
          onClick={onApply}
          className="w-full rounded-lg bg-accent px-4 py-2.5 font-semibold text-white hover:bg-accent-hover"
        >
          Appliquer le filigrane
        </button>
      )}
    </div>
  );
}
