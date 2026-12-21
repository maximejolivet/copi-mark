import type { Metadata } from "next";
// import localFont from "next/font/local";
import "./globals.css";

// const geistSans = localFont({
//   src: "./fonts/GeistVF.woff",
//   variable: "--font-geist-sans",
//   weight: "100 900",
// });
// const geistMono = localFont({
//   src: "./fonts/GeistMonoVF.woff",
//   variable: "--font-geist-mono",
//   weight: "100 900",
// });

export const runtime = "edge";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const description =
  "Ajoutez un filigrane à vos copies de documents (carte d'identité, justificatifs) directement dans votre navigateur : aucun fichier n'est envoyé sur un serveur.";

export const metadata: Metadata = {
  title: "Garde-Copie - Vos documents, réservés à leur destinataire",
  description,
  icons: {
    icon: "/favicon.ico",
  },
  keywords: [
    "filigrane",
    "filigrane document",
    "filigrane carte d'identité",
    "filigrane local",
    "garde-copie",
  ],
  metadataBase: new URL(siteUrl),
  applicationName: "Garde-Copie",
  robots: {
    index: true,
    follow: true,
  },

  creator: "Maxime Jolivet",
  appleWebApp: {
    title: "Garde-Copie",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    images: ["/og-image.png"],
    type: "website",
    siteName: "Garde-Copie",
    locale: "fr-FR",
    url: siteUrl,
    title: "Garde-Copie - Vos documents, réservés à leur destinataire",
    description,
    countryName: "France",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-[100%] w-[100%]">
      <body
        // ${geistSans.variable} ${geistMono.variable}
        className={` antialiased flex flex-col items-center justify-center w-[100vw] h-[100%] overflow-auto select-none `}
      >
        <div className="h-full w-full flex flex-col relative overflow-auto select-none">
          {children}
        </div>
      </body>
    </html>
  );
}
