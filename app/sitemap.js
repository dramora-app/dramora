import { series } from "../lib/data";

export default function sitemap() {
  const base = "https://www.serialeo.com";
  const now = new Date();
  const pages = ["", "/search", "/termeni", "/confidentialitate", "/rambursare"].map((p) => ({
    url: base + p,
    lastModified: now,
    changeFrequency: p === "" ? "daily" : "monthly",
    priority: p === "" ? 1 : 0.5,
  }));
  const shows = series.map((s) => ({
    url: `${base}/serie/${s.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  return [...pages, ...shows];
}
