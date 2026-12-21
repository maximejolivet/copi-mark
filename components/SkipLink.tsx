"use client";

import { useLocale } from "@/lib/i18n/locale";

export default function SkipLink() {
  const { t } = useLocale();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-2xl focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
    >
      {t("skip.content")}
    </a>
  );
}
