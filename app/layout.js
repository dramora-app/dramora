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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.serialeo.com/#organization",
      name: "Serialeo",
      url: "https://www.serialeo.com",
      logo: "https://www.serialeo.com/icon-192.png",
      sameAs: ["https://www.tiktok.com/@serialeo"],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.serialeo.com/#website",
      name: "Serialeo",
      alternateName: "serialeo.com",
      url: "https://www.serialeo.com",
      inLanguage: "ro-RO",
      publisher: { "@id": "https://www.serialeo.com/#organization" },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
