"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { series } from "../../../lib/data";
import { getUser, loadRemote, saveCoins, saveUnlocked } from "../../../lib/store";
import { supabase } from "../../../lib/supabase";

export default function SeriePage({ params }) {
  const { id } = use(params);
  const s = series.find((x) => x.id === id) || series[0];
  if (s.comingSoon) {
    return (
      <main className="pro">
        <header className="proNav" style={{ position: "static" }}>
          <a href="/" className="proLogo">DRAMORA</a>
          <nav className="proLinks"><a href="/">Acasă</a><a href="/search">Caută</a><a href="/profile">Profil</a></nav>
        </header>
        <section className="proSection" style={{ display: "flex", gap: 34, flexWrap: "wrap", alignItems: "flex-start" }}>
          <img src={s.poster} alt={s.title} style={{ width: 300, maxWidth: "86vw", aspectRatio: "2/3", objectFit: "cover", objectPosition: "center 15%", borderRadius: 16 }} />
          <div style={{ maxWidth: 560 }}>
            <span style={{ background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: "6px 12px", borderRadius: 6 }}>COMING SOON</span>
            <h1 style={{ fontSize: 42, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{s.title}</h1>
            <p className="proMuted" style={{ marginTop: 10 }}>{s.genre} · {s.totalEpisodes} episoade · 16+</p>
            <p style={{ fontSize: 18, lineHeight: 1.6, marginTop: 18 }}>{s.synopsis}</p>
            <p className="proMuted" style={{ marginTop: 16 }}>Primele 3 episoade vor fi gratuite. Intrigă maximă, ca de obicei.</p>
            <div style={{ display: "flex", gap: 12, marginTop: 26, flexWrap: "wrap" }}>
              <a href="/register" className="proBtnWhite">🔔 Anunță-mă la lansare</a>
              <a href="/" className="proBtnGray">← Înapoi la catalog</a>
            </div>
          </div>
        </section>
      </main>
    );
  }
  const [current, setCurrent] = useState(s.episodes[0]);
  const [coins, setCoins] = useState(100);
  const [unlocked, setUnlocked] = useState([]);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState("");
  const [user, setUser] = useState(null);
  const [vip, setVip] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const c = localStorage.getItem("dramora_coins");
    const u = localStorage.getItem("dramora_unlocked");
    if (c) setCoins(Number(c));
    if (u) setUnlocked(JSON.parse(u));
    supabase.rpc("increment_view", { sid: s.id });
    getUser().then(async (usr) => {
      setUser(usr);
      setAuthChecked(true);
      if (usr) {
        const remote = await loadRemote(usr.id);
        setCoins(remote.coins);
        setVip(!!remote.vipUntil && new Date(remote.vipUntil) > new Date());
        const mine = remote.unlocked.filter((k) => k.startsWith(s.id + ":")).map((k) => Number(k.split(":")[1]));
        setUnlocked(mine);
        localStorage.setItem("dramora_coins", String(remote.coins));
        localStorage.setItem("dramora_unlocked", JSON.stringify(mine));
      }
    });
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  function play(ep) {
    if (!user) { showToast("Creează cont ca să vezi episoadele. Trailerul e gratuit."); return; }
    if (vip || ep.free || unlocked.includes(ep.n)) {
      setCurrent(ep);
      if (!ep.src) showToast(`Episodul ${ep.n} se filmează acum. Revino mâine!`);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (coins >= ep.coins) {
      const newCoins = coins - ep.coins;
      const newUnlocked = [...unlocked, ep.n];
      setCoins(newCoins);
      setUnlocked(newUnlocked);
      localStorage.setItem("dramora_coins", String(newCoins));
      localStorage.setItem("dramora_unlocked", JSON.stringify(newUnlocked));
      saveCoins(user?.id, newCoins);
      saveUnlocked(user?.id, s.id, ep.n);
      setCurrent(ep);
      showToast(`Episodul ${ep.n} deblocat! -${ep.coins} monede`);
    } else {
      showToast("Nu ai destule monede. Ia un pachet de pe pagina principală.");
    }
  }

  return (
    <main>
      <header>
        <Link href="/" className="logo">DRAM<span>ORA</span></Link>
        <div className="coins">🪙 {coins}</div>
      </header>

      <div className="playerWrap">
        <video key={current.n} className="main" src={current.src || "/videos/ep1.mp4"} poster="/poster1.jpg" controls autoPlay playsInline />
        <h2 style={{ marginTop: 16 }}>{s.title}</h2>
        <p style={{ color: "#9a9aad", marginTop: 6 }}>
          Episodul {current.n}: {current.title} · {s.genre}
        </p>
        <div className="actions">
          <button className={liked ? "on" : ""} onClick={() => setLiked(!liked)}>❤️ {liked ? "34,2K" : "34,1K"}</button>
          <button className={saved ? "on" : ""} onClick={() => { setSaved(!saved); showToast(saved ? "Scos din lista ta" : "Salvat în lista ta"); }}>🔖 Salvează</button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("Link copiat! Trimite-l prietenilor."); }}>↗ Distribuie</button>
        </div>

        <div className="epSheet">
          <div className="epSheetHead">
            <img src={s.poster} alt="" />
            <div>
              <div className="epSheetTitle">{s.title}</div>
              <div className="v3Muted">{s.totalEpisodes} episoade · Primele 3 gratis</div>
            </div>
          </div>
          <div className="epRanges"><span className="active">1–30</span><span>31–50</span></div>
          <div className="epGrid">
            {Array.from({ length: s.totalEpisodes }, (_, i) => {
              const ep = s.episodes.find((e) => e.n === i + 1) || { n: i + 1, title: "În curând", duration: "1:00", coins: 30 };
              const open = !!user && (vip || ep.free || unlocked.includes(ep.n));
              return (
                <button key={ep.n} className={`epCell ${current.n === ep.n ? "active" : ""}`} onClick={() => play(ep)} title={ep.title}>
                  {open ? ep.n : `🔒 ${ep.n}`}
                </button>
              );
            })}
          </div>
        </div>
        <p style={{ color: "#9a9aad", marginTop: 14, fontSize: 14 }}>
          Episoadele 11–30 apar zilnic. Activează notificările ca să nu pierzi niciun cliffhanger.
        </p>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
