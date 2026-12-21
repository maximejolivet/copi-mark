"use client";

import { useLocale } from "@/lib/i18n/locale";
import type { Locale } from "@/lib/i18n/messages";

const LANGUAGES: { code: Locale; label: "lang.fr" | "lang.en"; short: string }[] = [
  { code: "fr", label: "lang.fr", short: "FR" },
  { code: "en", label: "lang.en", short: "EN" },
];

// The flags are decoration: the language name is the accessible label.
function FlagFr() {
  return (
    <svg aria-hidden="true" viewBox="0 0 3 2" className="h-4 w-6 shrink-0 rounded-sm ring-1 ring-inset ring-black/15">
      <rect width="1" height="2" fill="#002395" />
      <rect x="1" width="1" height="2" fill="#fff" />
      <rect x="2" width="1" height="2" fill="#ED2939" />
    </svg>
  );
}

function FlagUk() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 30" className="h-4 w-6 shrink-0 rounded-sm ring-1 ring-inset ring-black/15">
      <clipPath id="uk-clip">
        <rect width="60" height="30" />
      </clipPath>
      <g clipPath="url(#uk-clip)">
        <rect width="60" height="30" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
        <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div role="group" aria-label={t("lang.label")} className="inline-flex rounded-full border border-line bg-surface p-1">
      {LANGUAGES.map(({ code, label, short }) => {
        const selected = locale === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected}
            title={t(label)}
            onClick={() => setLocale(code)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors ${
              selected ? "bg-fg text-white" : "text-soft hover:text-fg"
            }`}
          >
            {code === "fr" ? <FlagFr /> : <FlagUk />}
            <span>{short}</span>
            <span className="sr-only">{t(label)}</span>
          </button>
        );
      })}
    </div>
  );
}
