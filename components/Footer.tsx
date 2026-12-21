"use client";

import { useLocale } from "@/lib/i18n/locale";

export default function Footer() {
  const { t } = useLocale();
  return (
    <footer className="w-full border-t border-line">
      <p className="mx-auto max-w-6xl px-5 pt-5 text-sm font-semibold">{t("footer.trust")}</p>
      <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-soft">
        {t("footer.by")}{" "}
        <a
          href="https://www.maxime.bzh"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          Maxime Jolivet
        </a>
        {t("footer.fork")}{" "}
        <a
          href="https://github.com/cyberclarence/filigraneur"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          Filigraneur
        </a>{" "}
        {t("footer.origin")}{" "}
        <a
          href="https://github.com/maximejolivet/garde-copie/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          AGPL-3.0
        </a>
        .
      </p>
    </footer>
  );
}
