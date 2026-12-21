import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import SkipLink from "@/components/SkipLink";
import { LocaleProvider } from "@/lib/i18n/locale";

const font = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const description =
  "Ajoutez un filigrane à vos copies de documents (carte d'identité, justificatifs) directement dans votre navigateur : aucun fichier n'est envoyé sur un serveur.";

export const metadata: Metadata = {
  title: "Garde-Copie - Vos documents, réservés à leur destinataire",
  description,
  keywords: [
    "filigrane",
    "filigrane document",
    "filigrane carte d'identité",
    "filigrane local",
    "garde-copie",
  ],
  applicationName: "Garde-Copie",
  referrer: "strict-origin-when-cross-origin",
  robots: { index: true, follow: true },
  creator: "Maxime Jolivet",
  appleWebApp: { title: "Garde-Copie", statusBarStyle: "black-translucent" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className={`${font.variable} min-h-dvh bg-canvas font-sans text-fg antialiased`}>
        <LocaleProvider>
          <SkipLink />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
