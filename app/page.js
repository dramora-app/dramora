"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { series, cast } from "../lib/data";

export default function Home() {
  const [myList, setMyList] = useState([]);
  const [liked, setLiked] = useState([]);
  const [coins, setCoins] = useState(100);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const l = localStorage.getItem("dramora_mylist");
    const c = localStorage.getItem("dramora_coins");
    if (l) setMyList(JSON.parse(l));
    if (c) setCoins(Number(c));
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function toggleList(id, title) {
    const next = myList.includes(id) ? myList.filter((x) => x !== id) : [...myList, id];
    setMyList(next);
    localStorage.setItem("dramora_mylist", JSON.stringify(next));
    showToast(next.includes(id) ? `„${title}” adăugată în Lista mea` : `„${title}” scoasă din Lista mea`);
  }

  function toggleLike(id) {
    setLiked(liked.includes(id) ? liked.filter((x) => x !== id) : [...liked, id]);
  }

  return (
    <main className="feed">
      {series.map((s, i) => (
        <section key={s.id} className="feedCard">
          <img src={i === 0 && s.banner ? s.banner : s.poster} alt={s.title} />
          {i === 0 && (
            <>
              <div className="feedTop">
                <div className="feedLogo">dramora</div>
                <div className="feedIcons">
                  <span>🔍</span>
                  <span>🪙 {coins}</span>
                  <a href="#preturi">👑</a>
                </div>
              </div>
              <div className="feedTabs">
                <span>Urmăresc</span>
                <span className="active">Pentru tine</span>
              </div>
            </>
          )}
          <div className="feedActions">
            <button onClick={() => toggleLike(s.id)}>
              <span className="ico">{liked.includes(s.id) ? "❤️" : "🤍"}</span>
              {liked.includes(s.id) ? "34,2K" : "34,1K"}
            </button>
            <button onClick={() => showToast("Comentariile se deschid la lansare.")}>
              <span className="ico">💬</span>1.204
            </button>
            <button onClick={() => toggleList(s.id, s.title)}>
              <span className="ico">{myList.includes(s.id) ? "✅" : "🔖"}</span>
              Salvează
            </button>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("Link copiat!"); }}>
              <span className="ico">↗️</span>Distribuie
            </button>
          </div>
          <div className="feedInfo">
            <span className="feedBadge">{s.comingSoon ? "ÎN CURÂND" : "EPISODUL 1 · GRATIS"}</span>
            {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
            <p className="feedQuote">{s.synopsis}</p>
            <div className="feedChips">
              <span>#{s.genre.split("·")[0].trim().toLowerCase()}</span>
              <span>{s.totalEpisodes} episoade</span>
              {!s.comingSoon && <span>▶ {s.views}</span>}
            </div>
            {!s.comingSoon && (
              <Link href={`/serie/${s.id}`} className="feedPlay">▶ Continuă episodul</Link>
            )}
          </div>
        </section>
      ))}

      <section className="feedSection">
        <h2>Personajele Dramora</h2>
        <p className="v3Muted" style={{ marginBottom: 16 }}>Principalii în toate serialele. Personaje noi apar în fiecare poveste.</p>
        <div className="v3CastGrid">
          {cast.map((c) => (
            <div key={c.name} className="v3CastCard">
              <img src={c.img} alt={c.name} />
              <div className="v3CardTitle">{c.name}</div>
              <div className="v3CastRole">{c.role}</div>
              <div className="v3Muted">{c.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="feedSection" id="preturi">
        <h2>Monede Dramora</h2>
        <p className="v3Muted">Primele 3 episoade din fiecare serie sunt gratuite. Restul: 30 de monede per episod.</p>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="v3Muted">10 episoade · 19,99 lei</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="v3Muted">30 episoade · 44,99 lei</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price"><div className="v3Big">👑 VIP</div><div className="v3Muted">Totul nelimitat · 39,99 lei/lună</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Abonează-te</button></div>
        </div>
        <p className="v3Muted" style={{ marginTop: 34 }}>Dramora © 2026 · Mini-serii verticale în română · Personaje fictive, generate cu AI și etichetate ca atare.</p>
      </section>

      <nav className="feedBottomNav">
        <Link href="/" className="active"><span>⌂</span>Acasă</Link>
        <a href="#preturi"><span>🧭</span>Descoperă</a>
        <Link href={`/serie/${series[0].id}`}><span className="feedCenterBtn">▶</span></Link>
        <a href="#preturi"><span>🔖</span>Lista mea</a>
        <Link href="/"><span>👤</span>Profil</Link>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
