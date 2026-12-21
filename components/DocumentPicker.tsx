"use client";

import type { RefObject } from "react";
import FileField from "@/components/FileField";
import { useLocale } from "@/lib/i18n/locale";

type Props = {
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (files: File[]) => void;
};

export default function DocumentPicker({ inputRef, onPick }: Props) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="document" className="text-sm font-medium">
        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold tabular-nums text-white">1</span>
        {t("step.document")}
      </label>
      <FileField
        id="document"
        inputRef={inputRef}
        accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
        multiple
        onPick={onPick}
      />
    </div>
  );
}
