import "./globals.css";

export const metadata = {
  title: "Dramora — Mini-serii de dramă maximă",
  description: "Mini-serii verticale în română. Episoade de 60 de secunde, răsturnări de situație la fiecare pas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>{children}</body>
    </html>
  );
}
