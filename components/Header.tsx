"use client";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLocale } from "@/lib/i18n/locale";

export default function Header() {
  const { t } = useLocale();
  return (
    <header className="w-full border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 md:py-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold">Garde-Copie</p>
          <LanguageSwitcher />
        </div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl md:whitespace-nowrap">
          {t("header.headline")}
        </h1>
        <p className="max-w-3xl text-base text-soft">
          {t("header.intro")}{" "}
          <svg aria-hidden="true" viewBox="0 0 3 2" className="ml-1 inline h-4 w-6 rounded-sm align-[-0.1em]">
            <rect width="1" height="2" fill="#002395" />
            <rect x="1" width="1" height="2" fill="#fff" />
            <rect x="2" width="1" height="2" fill="#ED2939" />
          </svg>
        </p>
      </div>
    </header>
  );
}
