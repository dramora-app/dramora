"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { series } from "../../lib/data";

const GENRES = ["Toate", "Dramă", "Romance", "Thriller", "Răzbunare"];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("Toate");
  const results = useMemo(() => series.filter((s) => {
    const matchQ = (s.title + " " + s.genre + " " + s.synopsis).toLowerCase().includes(q.toLowerCase());
    const matchG = genre === "Toate" || s.genre.includes(genre);
    return matchQ && matchG;
  }), [q, genre]);

  return (
    <main className="pro">
      <header className="proNav" style={{ position: "static" }}>
        <Link href="/" className="proLogo">DRAMORA</Link>
        <nav className="proLinks"><Link href="/">Acasă</Link><Link href="/search" className="active">Caută</Link><Link href="/profile">Profil</Link></nav>
      </header>
      <section className="proSection">
        <h2 style={{ fontSize: 30 }}>Caută</h2>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Titluri, genuri, povești…"
          style={{ width: "100%", maxWidth: 640, background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 12, padding: "15px 16px", fontSize: 16, boxSizing: "border-box" }} />
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {GENRES.map((g) => (
            <button key={g} onClick={() => setGenre(g)}
              style={{ background: genre === g ? "#fff" : "#1c1c1e", color: genre === g ? "#000" : "#fff", border: 0, fontWeight: 700, padding: "9px 17px", borderRadius: 999, cursor: "pointer" }}>{g}</button>
          ))}
        </div>
        <div className="proThumbRow" style={{ marginTop: 26 }}>
          {results.map((s) => (
            <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="proThumb">
              <img src={s.poster} alt={s.title} />
              <div className="proThumbTitle">{s.title}</div>
              <div className="proMuted">{s.genre} · {s.comingSoon ? "În curând" : `▶ ${s.views}`}</div>
            </Link>
          ))}
        </div>
        {results.length === 0 && <p className="proMuted" style={{ marginTop: 20 }}>Niciun rezultat. Încearcă alt cuvânt.</p>}
      </section>
    </main>
  );
}
