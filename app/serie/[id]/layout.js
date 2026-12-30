import { series } from "../../../lib/data";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const s = series.find((x) => x.id === id);
  if (!s) return {};
  const title = `${s.title} — Serialeo`;
  const description = s.synopsis
    ? `${s.synopsis} Mini-serie verticală în română, episoade de 60 de secunde. Primești 90 de monede cadou după verificarea contului.`
    : "Mini-serie verticală în română, episoade de 60 de secunde. Primești 90 de monede cadou după verificarea contului.";
  const url = `https://www.serialeo.com/serie/${s.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ro_RO",
      url,
      siteName: "Serialeo",
      title,
      description,
      images: s.poster ? [{ url: s.poster, alt: s.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: s.poster ? [s.poster] : undefined,
    },
  };
}

export default function SerieLayout({ children }) {
  return children;
}
