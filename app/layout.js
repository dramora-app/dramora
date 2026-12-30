import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  metadataBase: new URL("https://www.serialeo.com"),
  title: "Serialeo — Mini-serii de dramă maximă",
  description: "Mini-serii verticale în română. Episoade de 60 de secunde, răsturnări de situație la fiecare pas. Primești 90 de monede cadou după verificarea contului.",
  manifest: "/manifest.json",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Serialeo" },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    url: "https://www.serialeo.com",
    siteName: "Serialeo",
    title: "Serialeo — Mini-serii de dramă maximă",
    description: "Mini-serii verticale în română. Episoade de 60 de secunde, răsturnări de situație la fiecare pas. Primești 90 de monede cadou după verificarea contului.",
    images: [{ url: "/posters/sotia.webp", alt: "Serialeo — Soția întoarsă din morți" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Serialeo — Mini-serii de dramă maximă",
    description: "Mini-serii verticale în română, episoade de 60 de secunde. 90 de monede cadou după verificarea contului.",
    images: ["/posters/sotia.webp"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0e14",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
