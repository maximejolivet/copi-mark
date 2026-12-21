"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/lib/i18n/locale";
import type { MessageKey } from "@/lib/i18n/messages";
import { first } from "@/lib/utils";
import type { Fields } from "@/lib/watermark/template";
import type { WatermarkStyle } from "@/lib/watermark/style";

const DENSITY_KEYS: MessageKey[] = ["density.1", "density.2", "density.3", "density.4", "density.5"];

type Props = {
  text: string;
  onTextChange: (text: string) => void;
  fields: Fields;
  onFieldsChange: (fields: Fields) => void;
  style: WatermarkStyle;
  onStyleChange: (style: WatermarkStyle) => void;
  autoPreview: boolean;
  onAutoPreviewChange: (enabled: boolean) => void;
  onApply: () => void;
};

export default function WatermarkForm({
  text,
  onTextChange,
  fields,
  onFieldsChange,
  style,
  onStyleChange,
  autoPreview,
  onAutoPreviewChange,
  onApply,
}: Props) {
  const { t } = useLocale();
  const opacity = Math.round(style.opacity * 100);

  return (
    <div className="flex flex-col gap-3">
      <Label htmlFor="watermark-text" className="text-sm font-medium">
        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold tabular-nums text-white">2</span>
        {t("watermark.text")}
      </Label>
      <Input
        id="watermark-text"
        type="text"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        className="h-10 border-fg bg-surface px-3 text-base"
        placeholder={t("watermark.placeholder")}
      />
      <p className="text-sm text-soft">{t("watermark.variables")}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="watermark-name" className="text-sm font-normal">{t("watermark.name")}</Label>
          <Input id="watermark-name" type="text" value={fields.nom} onChange={(e) => onFieldsChange({ ...fields, nom: e.target.value })} className="h-10 px-3 text-base" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="watermark-reference" className="text-sm font-normal">{t("watermark.reference")}</Label>
          <Input id="watermark-reference" type="text" value={fields.reference} onChange={(e) => onFieldsChange({ ...fields, reference: e.target.value })} className="h-10 px-3 text-base" />
        </div>
      </div>
      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <label className="flex min-h-11 items-center justify-between text-sm">
          {t("watermark.color")}
          <span className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tabular-nums text-soft">{style.color}</span>
            <input
              type="color"
              value={style.color}
              onChange={(e) => onStyleChange({ ...style, color: e.target.value })}
              className="size-11 cursor-pointer appearance-none overflow-hidden rounded-full border-2 border-white bg-transparent p-0 shadow-[0_0_0_1px_var(--color-line)] [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
            />
          </span>
        </label>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <Label htmlFor="watermark-opacity" className="text-sm font-normal">{t("watermark.opacity")}</Label>
            <span className="tabular-nums text-soft">{opacity} %</span>
          </div>
          <Slider
            id="watermark-opacity"
            min={10}
            max={100}
            step={5}
            value={[opacity]}
            onValueChange={(value) => onStyleChange({ ...style, opacity: first(value) / 100 })}
          />
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <Label htmlFor="watermark-density" className="text-sm font-normal">{t("watermark.density")}</Label>
            <span className="text-soft">{t(DENSITY_KEYS[style.density - 1])}</span>
          </div>
          <Slider
            id="watermark-density"
            min={1}
            max={5}
            step={1}
            value={[style.density]}
            onValueChange={(value) => onStyleChange({ ...style, density: first(value) })}
          />
        </div>
      </div>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Label htmlFor="auto-preview" className="text-sm font-normal">
          {t("watermark.auto")}
        </Label>
        <Switch id="auto-preview" checked={autoPreview} onCheckedChange={onAutoPreviewChange} />
      </div>
      {!autoPreview && (
        <Button type="button" size="lg" onClick={onApply} className="cta-press h-14 w-full rounded-full text-base font-semibold">
          {t("watermark.apply")}
        </Button>
      )}
    </div>
  );
}
