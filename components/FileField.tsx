"use client";

import { useState, type RefObject } from "react";
import { useLocale } from "@/lib/i18n/locale";

type Props = {
  id: string;
  accept: string;
  onPick: (file: File) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
};

// The native file input stays in the DOM for keyboard and screen readers; the visible control is a label.
export default function FileField({ id, accept, onPick, inputRef }: Props) {
  const { t } = useLocale();
  const [name, setName] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-3">
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={accept}
        className="peer sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setName(file.name);
            onPick(file);
          }
          e.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        className="cta-press inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-brand"
      >
        {t("file.choose")}
      </label>
      <span className="min-w-0 truncate text-sm text-soft" aria-live="polite">
        {name ?? t("file.none")}
      </span>
    </div>
  );
}
