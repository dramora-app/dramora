"use client";
import React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { series, categories } from "../lib/data";
import { getUser, signIn, signOut, loadRemote, saveListItem } from "../lib/store";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [myList, setMyList] = useState([]);
  const [coins, setCoins] = useState(null);
  const [toast, setToast] = useState("");
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("user");
  const [avatar, setAvatar] = useState(null);
  const [progress, setProgress] = useState([]);
  const [heroSettings, setHeroSettings] = useState({});
  const [viewCounts, setViewCounts] = useState({});
  const topRef = React.useRef(null);

  useEffect(() => {
    const refreshRemote = async () => {
      const u = await getUser();
      if (!u) return;
      const remote = await loadRemote(u.id);
      if (remote.coins !== null) setCoins(remote.coins);
      setMyList(remote.myList); setAvatar(remote.avatar); setProgress(remote.progress || []); if (remote.role === "admin") { setRole("admin"); }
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
      if (u) { const { data: adm } = await supabase.rpc("is_admin"); if (adm) { setRole("admin"); } }
      if (u) {
        const remote = await loadRemote(u.id);
        if (remote.coins !== null) setCoins(remote.coins);
        setMyList(remote.myList); setAvatar(remote.avatar); setProgress(remote.progress || []); if (remote.role === "admin") { setRole("admin"); }
      }
    });
  }, []);

  async function buy(pack) {
    const { data } = await supabase.auth.getSession();
    if (!data?.session) { showToast("Intră în cont ca să cumperi."); return; }
    const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ pack }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url; else showToast(j.error || "Eroare la plată. Încearcă din nou.");
  }
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  async function toggleList(id, title) {
    if (!user) { showToast("Intră în cont ca să salvezi în Lista mea."); return; }
    const adding = !myList.includes(id);
    const { error } = await saveListItem(user.id, id, adding);
    if (error) { showToast("Nu am putut salva în baza de date."); return; }
    setMyList(adding ? [...myList, id] : myList.filter((x) => x !== id));
    showToast(adding ? `„${title}” adăugată în Lista mea` : `„${title}” scoasă din Lista mea`);
  }

  const top10 = [...series].sort((a, b) => { const pin = { "sotia-intoarsa-din-morti": 0, "regele-alpha": 1 }; const pa = pin[a.id], pb = pin[b.id]; if (pa !== undefined || pb !== undefined) return (pa ?? 99) - (pb ?? 99); const liveA = (a.episodes?.some(e => e.src) || a.trailer) ? 1 : 0; const liveB = (b.episodes?.some(e => e.src) || b.trailer) ? 1 : 0; if (liveB !== liveA) return liveB - liveA; return (viewCounts[b.id] || 0) - (viewCounts[a.id] || 0); }).slice(0, 10);
  const hero = top10[heroIdx % top10.length] || series[0];

  useEffect(() => {
    const timer = setInterval(() => setHeroIdx((i) => i + 1), 6000);
    return () => clearInterval(timer);
  }, []);

  const saved = series.filter((s) => myList.includes(s.id));

  return (
    <main className="pro">
      <section className="proHero">
        <img key={hero.id + "-bg"} className="proHeroBg" src={hero.backdrop || hero.poster} alt="" />
        <img key={hero.id} className="proHeroPoster" src={hero.backdrop || hero.poster} alt={hero.title} style={{ objectPosition: "50% 12%", "--hero-transform": `translate(${(50-(heroSettings[hero.id]?.pos_x ?? 50))*0.6}%, ${(12-(heroSettings[hero.id]?.pos_y ?? 12))*0.6}%) scale(${heroSettings[hero.id]?.zoom ?? 1})` }} />
        <div className="proHeroShade" />
        <header className="proNav">
          <div className="proLogo" style={{ display: "flex", alignItems: "center", gap: 10 }}><img src="/logo.webp" alt="Serialeo" style={{ width: 38, height: 38, borderRadius: 9, objectFit: "cover" }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></div>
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
              <Link href="/profile" className="proAvatar" title={user.email} style={{ overflow: "hidden", padding: 0 }}>{avatar ? <img src={avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "✓"}</Link>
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
            <Link href={`/serie/${hero.id}`} className="proBtnGray">ⓘ Mai multe informații</Link>
            <button className="proBtnGray" onClick={() => toggleList(hero.id, hero.title)}>
              {myList.includes(hero.id) ? "✓ În Lista mea" : "+ Lista mea"}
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
          {top10.map((s, i) => (
            <Link key={s.id} href={`/serie/${s.id}`} className="proTopItem">
              <span className="proTopNum">{i + 1}</span>
              <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} />{s.comingSoon && <span style={{ position: "absolute", top: 10, left: 10, background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 11, letterSpacing: 1, padding: "5px 10px", borderRadius: 6 }}>COMING SOON</span>}</span>
            </Link>
          ))}
          </div>
        </div>
      </section>

      <div id="serii">
      {categories.map((cat) => {
        const items = series.filter((x) => x.category === cat);
        if (!items.length) return null;
        return (
          <section key={cat} className="proRow">
            <h2>{cat}</h2>
            <div style={{ position: "relative" }}>
            <button aria-label="Înapoi" onClick={(e) => e.currentTarget.parentElement.querySelector(".proCatRow")?.scrollBy({ left: -640, behavior: "smooth" })} style={{ position: "absolute", left: 6, top: "38%", zIndex: 5, width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(10,14,20,.82)", color: "#fff", fontSize: 22, cursor: "pointer" }}>‹</button>
            <button aria-label="Înainte" onClick={(e) => e.currentTarget.parentElement.querySelector(".proCatRow")?.scrollBy({ left: 640, behavior: "smooth" })} style={{ position: "absolute", right: 6, top: "38%", zIndex: 5, width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(10,14,20,.82)", color: "#fff", fontSize: 22, cursor: "pointer" }}>›</button>
            <div className="proCatRow">
              {items.map((s) => (
                <Link key={s.id} href={`/serie/${s.id}`} className="proThumb">
                  <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} />{s.comingSoon && <span style={{ position: "absolute", top: 10, left: 10, background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 11, letterSpacing: 1, padding: "5px 10px", borderRadius: 6 }}>COMING SOON</span>}</span>
                  <div className="proThumbTitle">{s.title}</div>
                  <div className="proMuted">{s.category} · {s.comingSoon ? "În curând" : `▶ ${s.views}`}</div>
                </Link>
              ))}
            </div>
            </div>
          </section>
        );
      })}
      </div>

      {progress.length > 0 && (
      <section className="proRow">
        <h2>Continuă vizionarea</h2>
        <div className="proThumbRow">
        {[...progress].sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at)).map((pr) => {
          const s = series.find((x) => x.id === pr.series_id);
          if (!s) return null;
          const ep = s.episodes.find((e) => e.n === pr.episode_n);
          const total = ep ? ep.duration.split(":").reduce((a,v)=>a*60+Number(v),0) : 65;
          const pct = Math.min(100, Math.round(pr.position_seconds / total * 100));
          const mm = Math.floor(pr.position_seconds/60), ss = String(pr.position_seconds%60).padStart(2,"0");
          return (
            <Link key={pr.series_id} href={`/serie/${s.id}?ep=${pr.episode_n}&t=${pr.position_seconds}`} className="proThumb">
              <span style={{ position: "relative", display: "block" }}><img src={s.poster} alt={s.title} /></span>
              <div className="proProgress"><div style={{ width: pct + "%" }} /></div>
              <div className="proThumbTitle">{s.title}</div>
              <div className="proMuted" style={{ fontSize: 13 }}>Ep. {pr.episode_n}{ep ? ` „${ep.title}”` : ""} · ai rămas la {mm}:{ss}</div>
            </Link>
          );
        })}
        </div>
      </section>
      )}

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


      <section className="proSection" id="preturi">
        <h2>Monede Serialeo</h2>
        <p className="proMuted">Primești 90 de monede cadou după verificarea contului cu codul primit pe email — primele 3 episoade la un serial la alegere. Apoi 30 de monede per episod sau VIP nelimitat.</p>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="proMuted">10 episoade · 19,99 lei</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => window.location.href = "/checkout?pack=coins300"}>Cumpără</button></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="proMuted">30 episoade · 44,99 lei</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => window.location.href = "/checkout?pack=coins900"}>Cumpără</button></div>
          <div className="v3Price"><div className="v3Big">👑 VIP</div><div className="proMuted">Totul nelimitat · 39,99 lei/lună</div><button className="proBtnWhite" style={{ marginTop: 16 }} onClick={() => window.location.href = "/checkout?pack=vip"}>Abonează-te</button></div>
        </div>
      </section>

      <footer className="proFooter">
        Serialeo © 2026 · Mini-serii verticale în română<br />
        Personaje fictive, generate cu AI și etichetate ca atare.<br />
        <span style={{ display: "inline-flex", gap: 18, marginTop: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/termeni">Termeni și condiții</Link>
          <Link href="/confidentialitate">Confidențialitate</Link>
          <Link href="/rambursare">Rambursare</Link>
          <a href="mailto:contact@serialeo.com">Contact</a>
        </span>
      </footer>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
