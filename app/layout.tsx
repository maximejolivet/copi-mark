import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const font = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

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
  metadataBase: new URL(siteUrl),
  applicationName: "Garde-Copie",
  robots: { index: true, follow: true },
  creator: "Maxime Jolivet",
  appleWebApp: { title: "Garde-Copie", statusBarStyle: "black-translucent" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className={`${font.variable} min-h-dvh bg-canvas font-sans text-fg antialiased`}>
        {children}
      </body>
    </html>
  );
}
