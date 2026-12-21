"use client";

import { useState, type RefObject } from "react";
import { useLocale } from "@/lib/i18n/locale";

type Props = {
  id: string;
  accept: string;
  onPick: (files: File[]) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  multiple?: boolean;
};

// The native file input stays in the DOM for keyboard and screen readers; the visible control is a label.
export default function FileField({ id, accept, onPick, inputRef, multiple }: Props) {
  const { t } = useLocale();
  const [name, setName] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-3">
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="peer sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) {
            setName(files.length > 1 ? t("file.count", { n: files.length }) : files[0].name);
            onPick(files);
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
