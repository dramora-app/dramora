"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { series, cast } from "../lib/data";

const TABS = ["POPULAR", "NOU", "CLASAMENT"];

export default function Home() {
  const hero = series[0];
  const [tab, setTab] = useState("POPULAR");
  const [query, setQuery] = useState("");
  const [myList, setMyList] = useState([]);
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

  const visible = useMemo(() => {
    let list = [...series];
    if (tab === "NOU") list = list.reverse();
    if (tab === "CLASAMENT") list = list.sort((a, b) => (a.comingSoon ? 1 : -1));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((s) => (s.title + " " + s.genre).toLowerCase().includes(q));
    }
    return list;
  }, [tab, query]);

  const saved = series.filter((s) => myList.includes(s.id));

  return (
    <main className="v3">
      <header className="v3Header">
        <div className="v3Brand">
          <div className="v3Mark">D</div>
          <div className="v3Wordmark">DRAMORA</div>
        </div>
        <div className="v3SearchBox">
          <span>🔍</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Caută o serie…" />
          {query && <button onClick={() => setQuery("")}>✕</button>}
        </div>
        <nav className="v3Nav">
          {TABS.map((t) => (
            <a key={t} href="#popular" className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t.charAt(0) + t.slice(1).toLowerCase()}
            </a>
          ))}
          <a href="#preturi">Monede</a>
        </nav>
        <div className="v3Coins">🪙 {coins}</div>
        <a href="#preturi" className="v3Vip">👑 VIP</a>
      </header>

      <div className="v3Tabs">
        {TABS.map((t) => (
          <span key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</span>
        ))}
      </div>

      <section className="v3Hero">
        <img src={hero.banner || hero.poster} alt={hero.title} />
        <div className="v3HeroText">
          <div className="v3Kicker">SERIE ORIGINALĂ · DRAMĂ</div>
          <h1>Soția întoarsă <em>din morți</em></h1>
          <p>{hero.synopsis}</p>
          <div className="v3HeroBtns">
            <Link href={`/serie/${hero.id}`} className="v3BtnPrimary">▶ Redă episodul 1</Link>
            <button className="v3BtnGhost" onClick={() => toggleList(hero.id, hero.title)}>
              {myList.includes(hero.id) ? "✓ În Lista mea" : "＋ Lista mea"}
            </button>
            <span className="v3Meta">30 episoade · 16+ · Primele 3 gratis</span>
          </div>
        </div>
      </section>

      <section className="v3Section">
        <h2>Continuă vizionarea</h2>
        <Link href={`/serie/${hero.id}`} className="v3Continue">
          <img src={hero.poster} alt="" />
          <div className="v3ContinueInfo">
            <div className="v3ContinueTitle">{hero.title}</div>
            <div className="v3Muted">Episodul 1 · Nunta · mai ai 41 de secunde</div>
            <div className="v3Progress"><div style={{ width: "38%" }} /></div>
          </div>
          <div className="v3Play">▶</div>
        </Link>
      </section>

      <section className="v3Section" id="popular">
        <h2>{tab}{query ? ` · rezultate pentru „${query}”` : ""}</h2>
        {visible.length === 0 ? (
          <p className="v3Muted">Nicio serie găsită. Încearcă alt titlu sau gen.</p>
        ) : (
          <div className="v3Grid">
            {visible.map((s, i) => (
              <div key={s.id} className="v3CardWrap">
                <Link href={s.comingSoon ? "/" : `/serie/${s.id}`} className="v3Card">
                  <img src={s.poster} alt={s.title} />
                  <div className="v3CardTitle">{tab === "CLASAMENT" ? `${i + 1}. ` : ""}{s.title}</div>
                  <div className="v3Muted">{s.genre} · {s.comingSoon ? "În curând" : `▶ ${s.views}`}</div>
                </Link>
                <button className="v3SaveBtn" onClick={() => toggleList(s.id, s.title)}>
                  {myList.includes(s.id) ? "✓ Salvat" : "＋ Lista mea"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {saved.length > 0 && (
        <section className="v3Section">
          <h2>Lista mea</h2>
          <div className="v3Grid">
            {saved.map((s) => (
              <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="v3Card">
                <img src={s.poster} alt={s.title} />
                <div className="v3CardTitle">{s.title}</div>
                <div className="v3Muted">{s.genre}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="v3Section">
        <h2>Personajele Dramora</h2>
        <p className="v3Muted" style={{ marginBottom: 16 }}>Aceeași trupă în toate serialele. Aceleași fețe, aceleași voci — povești noi.</p>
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

      <section className="v3Section" id="preturi">
        <h2>Monede Dramora</h2>
        <p className="v3Muted">Primele 3 episoade din fiecare serie sunt gratuite. Restul se deblochează cu monede — 30 de monede per episod.</p>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="v3Muted">10 episoade · 19,99 lei</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="v3Muted">30 episoade · 44,99 lei</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price"><div className="v3Big">👑 VIP</div><div className="v3Muted">Totul nelimitat · 39,99 lei/lună</div><button className="v3BtnPrimary" onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Abonează-te</button></div>
        </div>
      </section>

      <footer className="v3Footer">
        <div className="v3Brand" style={{ marginBottom: 14 }}>
          <div className="v3Mark">D</div>
          <div className="v3Wordmark">DRAMORA</div>
        </div>
        <p>Mini-serii verticale în română. Episoade de 60 de secunde, dramă maximă.</p>
        <p style={{ marginTop: 8 }}>Personaje fictive, generate cu AI și etichetate ca atare. © 2026 Dramora</p>
      </footer>

      <nav className="v3BottomNav">
        <Link href="/" className="active"><span>⌂</span>Acasă</Link>
        <a href="#popular"><span>▶</span>Pentru tine</a>
        <a href="#popular"><span>🔖</span>Lista mea</a>
        <a href="#preturi"><span>🪙</span>Monede</a>
        <Link href="/"><span>👤</span>Profil</Link>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
