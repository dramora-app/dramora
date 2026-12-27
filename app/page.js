"use client";
import React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { series, cast } from "../lib/data";
import { getUser, signIn, signOut, loadRemote, saveListItem } from "../lib/store";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [myList, setMyList] = useState([]);
  const [coins, setCoins] = useState(null);
  const [toast, setToast] = useState("");
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("user");
  const [heroSettings, setHeroSettings] = useState({});
  const [viewCounts, setViewCounts] = useState({});
  const topRef = React.useRef(null);

  useEffect(() => {
    const l = localStorage.getItem("dramora_mylist");
    const c = localStorage.getItem("dramora_coins");
    if (l) setMyList(JSON.parse(l));
    if (c) setCoins(Number(c));
    if (localStorage.getItem("serialeo_role") === "admin") setRole("admin");
    const refreshRemote = async () => {
      const u = await getUser();
      if (!u) return;
      const remote = await loadRemote(u.id);
      if (remote.coins !== null) setCoins(remote.coins);
      setMyList(remote.myList); if (remote.role === "admin") { setRole("admin"); localStorage.setItem("serialeo_role","admin"); }
      if (remote.coins !== null) localStorage.setItem("dramora_coins", String(remote.coins));
    };
    window.addEventListener("focus", refreshRemote);
    document.addEventListener("visibilitychange", refreshRemote);
    supabase.from("hero_settings").select("*").then(({ data }) => {
      if (data) setHeroSettings(Object.fromEntries(data.map((r) => [r.series_id, r])));
    });
    supabase.from("series_views").select("series_id,views").then(({ data }) => {
      if (data) setViewCounts(Object.fromEntries(data.map((r) => [r.series_id, r.views])));
    });
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user || null;
      setUser(u);
      if (u) { const { data: adm } = await supabase.rpc("is_admin"); if (adm) { setRole("admin"); localStorage.setItem("serialeo_role","admin"); } }
      if (u) {
        const remote = await loadRemote(u.id);
        if (remote.coins !== null) setCoins(remote.coins);
        setMyList(remote.myList); if (remote.role === "admin") { setRole("admin"); localStorage.setItem("serialeo_role","admin"); }
        if (remote.coins !== null) localStorage.setItem("dramora_coins", String(remote.coins));
        localStorage.setItem("dramora_mylist", JSON.stringify(remote.myList));
      }
    });
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function toggleList(id, title) {
    const next = myList.includes(id) ? myList.filter((x) => x !== id) : [...myList, id];
    setMyList(next);
    localStorage.setItem("dramora_mylist", JSON.stringify(next));
    saveListItem(user?.id, id, next.includes(id));
    showToast(next.includes(id) ? `„${title}” adăugată în Lista mea` : `„${title}” scoasă din Lista mea`);
  }

  const top10 = [...series].sort((a, b) => (viewCounts[b.id] || 0) - (viewCounts[a.id] || 0)).slice(0, 10);
  const hero = top10[heroIdx % top10.length] || series[0];

  useEffect(() => {
    const timer = setInterval(() => setHeroIdx((i) => i + 1), 6000);
    return () => clearInterval(timer);
  }, []);

  const saved = series.filter((s) => myList.includes(s.id));

  return (
    <main className="pro">
      <section className="proHero">
        <img key={hero.id + "-bg"} className="proHeroBg" src={hero.poster} alt="" />
        <img key={hero.id} className="proHeroPoster" src={hero.poster} alt={hero.title} style={{ objectPosition: "50% 12%", "--hero-transform": `translate(${(50-(heroSettings[hero.id]?.pos_x ?? 50))*0.6}%, ${(12-(heroSettings[hero.id]?.pos_y ?? 12))*0.6}%) scale(${heroSettings[hero.id]?.zoom ?? 1})` }} />
        <div className="proHeroShade" />
        <header className="proNav">
          <div className="proLogo">SERIALEO</div>
          <nav className="proLinks">
            <Link href="/" className="active">Acasă</Link>
            <a href="#serii">Serii</a>
            <a href="#top">Noi și populare</a>
            <a href="#lista">Lista mea</a>
          </nav>
          <div className="proRight">
            <Link href="/search">🔍</Link>
            {role === "admin" && <Link href="/admin" className="proBtnWhite" style={{ padding: "8px 14px", fontSize: 13 }}>Admin CRM</Link>}
            <span>🪙 {coins ?? "…"}</span>
            {user ? (
              <Link href="/profile" className="proAvatar" title={user.email}>✓</Link>
            ) : (
              <Link href="/login" className="proBtnWhite" style={{ padding: "9px 18px", fontSize: 14 }}>Intră în cont</Link>
            )}
          </div>
        </header>
        <div className="proInfo">
          <div className="proKicker">SERIALEO ORIGINAL{hero.comingSoon ? " · COMING SOON" : ""}</div>
          <h1 key={hero.id + "-t"}>{hero.title}</h1>
          <div className="proBadges">
            <span className="proMatch">#{heroIdx % 10 + 1} azi în România</span>
            <span>2026</span>
            <span className="proBox">16+</span>
            <span>{hero.totalEpisodes}+ episoade</span>
            <span className="proBox">HD</span>
          </div>
          <p>{hero.synopsis}</p>
          <div className="proBtns">
            <Link href={`/serie/${hero.id}`} className="proBtnWhite">▶ Redă</Link>
            <button className="proBtnGray" onClick={() => toggleList(hero.id, hero.title)}>
              {myList.includes(hero.id) ? "✓ În Lista mea" : "ⓘ Mai multe informații"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 7, marginTop: 26 }}>
            {top10.map((s, i) => (
              <button key={s.id} aria-label={s.title} onClick={() => setHeroIdx(i)}
                style={{ width: i === heroIdx % 10 ? 30 : 10, height: 5, borderRadius: 99, border: 0, cursor: "pointer", background: i === heroIdx % 10 ? "#38bdf8" : "rgba(255,255,255,.35)", transition: "all .4s" }} />
            ))}
          </div>
        </div>
      </section>

      <section className="proRow" id="top">
        <h2>Top 10 azi în România</h2>
        <div style={{ position: "relative" }}>
          <button aria-label="Înapoi" onClick={() => topRef.current?.scrollBy({ left: -640, behavior: "smooth" })} style={{ position: "absolute", left: 6, top: "38%", zIndex: 5, width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(10,14,20,.82)", color: "#fff", fontSize: 22, cursor: "pointer" }}>‹</button>
          <button aria-label="Înainte" onClick={() => topRef.current?.scrollBy({ left: 640, behavior: "smooth" })} style={{ position: "absolute", right: 6, top: "38%", zIndex: 5, width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(10,14,20,.82)", color: "#fff", fontSize: 22, cursor: "pointer" }}>›</button>
          <div className="proTopRow" ref={topRef} style={{ scrollBehavior: "smooth" }}>
          {[...series].sort((a, b) => (viewCounts[b.id] || 0) - (viewCounts[a.id] || 0)).slice(0, 10).map((s, i) => (
            <Link key={s.id} href={`/serie/${s.id}`} className="proTopItem">
              <span className="proTopNum">{i + 1}</span>
              <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} />{s.comingSoon && <span style={{ position: "absolute", top: 10, left: 10, background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 11, letterSpacing: 1, padding: "5px 10px", borderRadius: 6 }}>COMING SOON</span>}</span>
            </Link>
          ))}
          </div>
        </div>
      </section>

      <section className="proRow" id="serii">
        <h2>Drame de răzbunare</h2>
        <div className="proThumbRow">
          {series.map((s) => (
            <Link key={s.id} href={`/serie/${s.id}`} className="proThumb">
              <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} />{s.comingSoon && <span style={{ position: "absolute", top: 10, left: 10, background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 11, letterSpacing: 1, padding: "5px 10px", borderRadius: 6 }}>COMING SOON</span>}</span>
              <div className="proThumbTitle">{s.title}</div>
              <div className="proMuted">{s.genre} · {s.comingSoon ? "În curând" : `▶ ${s.views}`}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="proRow">
        <h2>Continuă vizionarea</h2>
        <Link href={`/serie/${hero.id}`} className="proContinue">
          <img src={hero.poster} alt="" />
          <div className="proProgress"><div style={{ width: "38%" }} /></div>
          <div className="proMuted" style={{ marginTop: 8 }}>Ep. 1 „Nunta” · mai ai 41 sec</div>
        </Link>
      </section>

      {saved.length > 0 && (
        <section className="proRow" id="lista">
          <h2>Lista mea</h2>
          <div className="proThumbRow">
            {saved.map((s) => (
              <Link key={s.id} href={`/serie/${s.id}`} className="proThumb">
                <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} />{s.comingSoon && <span style={{ position: "absolute", top: 10, left: 10, background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 11, letterSpacing: 1, padding: "5px 10px", borderRadius: 6 }}>COMING SOON</span>}</span>
                <div className="proThumbTitle">{s.title}</div>
                <div className="proMuted">{s.genre}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="proSection">
        <h2>Personajele Serialeo</h2>
        <p className="proMuted" style={{ marginBottom: 16 }}>Principalii în toate serialele. Personaje noi apar în fiecare poveste.</p>
        <div className="v3CastGrid">
          {cast.map((c) => (
            <div key={c.name} className="v3CastCard">
              <img src={c.img} alt={c.name} />
              <div className="v3CardTitle">{c.name}</div>
              <div className="v3CastRole">{c.role}</div>
              <div className="proMuted">{c.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="proSection" id="preturi">
        <h2>Monede Serialeo</h2>
        <p className="proMuted">Primele 3 episoade din fiecare serie sunt gratuite. Restul: 30 de monede per episod.</p>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="proMuted">10 episoade · 19,99 lei</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="proMuted">30 episoade · 44,99 lei</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Cumpără</button></div>
          <div className="v3Price"><div className="v3Big">👑 VIP</div><div className="proMuted">Totul nelimitat · 39,99 lei/lună</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => showToast("Plățile se activează la lansare (Stripe).")}>Abonează-te</button></div>
        </div>
      </section>

      <footer className="proFooter">
        Serialeo © 2026 · Mini-serii verticale în română<br />
        Personaje fictive, generate cu AI și etichetate ca atare.
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
