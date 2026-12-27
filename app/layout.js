import "./globals.css";

export const metadata = {
  title: "Serialeo — Mini-serii de dramă maximă",
  description: "Mini-serii verticale în română. Episoade de 60 de secunde, răsturnări de situație la fiecare pas.",
  manifest: "/manifest.json",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Serialeo" },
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
      <body>{children}</body>
    </html>
  );
}
