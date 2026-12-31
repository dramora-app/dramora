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

export default async function SerieLayout({ children, params }) {
  const { id } = await params;
  const s = series.find((x) => x.id === id);
  if (!s) return children;
  const url = `https://www.serialeo.com/serie/${s.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: s.title,
    url,
    inLanguage: "ro-RO",
    genre: s.category || undefined,
    description: s.synopsis || undefined,
    image: s.poster ? `https://www.serialeo.com${s.poster}` : undefined,
    numberOfEpisodes: s.totalEpisodes || undefined,
    publisher: { "@id": "https://www.serialeo.com/#organization" },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
