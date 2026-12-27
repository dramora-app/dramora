"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { series } from "../../../lib/data";
import { getUser, loadRemote, saveListItem, saveLike, saveProgress } from "../../../lib/store";
import { supabase } from "../../../lib/supabase";

export default function SeriePage({ params }) {
  const { id } = use(params);
  const s = series.find((x) => x.id === id) || series[0];
  if (s.comingSoon) {
    return (
      <main className="pro">
        <header className="proNav" style={{ position: "static" }}>
          <a href="/" className="proLogo">SERIALEO</a>
          <nav className="proLinks"><a href="/">Acasă</a><a href="/search">Caută</a><a href="/profile">Profil</a></nav>
        </header>
        <section className="proSection" style={{ display: "flex", gap: 34, flexWrap: "wrap", alignItems: "flex-start" }}>
          <img src={s.poster} alt={s.title} style={{ width: 300, maxWidth: "86vw", aspectRatio: "2/3", objectFit: "cover", objectPosition: "center 15%", borderRadius: 16 }} />
          <div style={{ maxWidth: 560 }}>
            <span style={{ background: "#0ea5e9", color: "#fff", fontWeight: 900, fontSize: 12, letterSpacing: 1, padding: "6px 12px", borderRadius: 6 }}>COMING SOON</span>
            <h1 style={{ fontSize: 42, fontWeight: 900, marginTop: 18, lineHeight: 1.1 }}>{s.title}</h1>
            <p className="proMuted" style={{ marginTop: 10 }}>{s.genre} · {s.totalEpisodes} episoade · 16+</p>
            <p style={{ fontSize: 18, lineHeight: 1.6, marginTop: 18 }}>{s.synopsis}</p>
            <p className="proMuted" style={{ marginTop: 16 }}>90 de monede cadou după verificarea contului cu codul primit pe email — primele 3 episoade la un serial la alegere.</p>
            {s.trailer && (
              <div style={{ marginTop: 22 }}>
                <h3 style={{ fontWeight: 900, fontSize: 20, marginBottom: 12 }}>Trailer</h3>
                <video src={s.trailer} poster={s.poster} controls playsInline style={{ width: 300, maxWidth: "86vw", aspectRatio: "9/16", objectFit: "cover", borderRadius: 16, background: "#000" }} />
              </div>
            )}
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
  const [coins, setCoins] = useState(null);
  const [unlocked, setUnlocked] = useState([]);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState("");
  const [user, setUser] = useState(null);
  const [vip, setVip] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [view, setView] = useState("menu");
  const [range, setRange] = useState(0);
  const [trailer, setTrailer] = useState(false);

  useEffect(() => {
    supabase.rpc("increment_view", { sid: s.id });
    async function refresh(usr) {
      setUser(usr);
      setAuthChecked(true);
      if (usr) {
        const remote = await loadRemote(usr.id);
        if (remote.coins !== null) setCoins(remote.coins);
        setVip(!!remote.vipUntil && new Date(remote.vipUntil) > new Date());
        const mine = remote.unlocked.filter((k) => k.startsWith(s.id + ":")).map((k) => Number(k.split(":")[1]));
        setUnlocked(mine);
        setSaved(remote.myList.includes(s.id));
        setLiked((remote.likes || []).includes(s.id));
      }
    }
    supabase.auth.getSession().then(({ data }) => refresh(data.session?.user || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => refresh(session?.user || null));
    const onFocus = () => supabase.auth.getSession().then(({ data }) => refresh(data.session?.user || null));
    window.addEventListener("focus", onFocus);
    return () => { sub.subscription.unsubscribe(); window.removeEventListener("focus", onFocus); };
  }, []);

  async function toggleSaved() {
    if (!user) { showToast("Intră în cont ca să salvezi în Lista mea."); return; }
    const { error } = await saveListItem(user.id, s.id, !saved);
    if (error) { showToast("Nu am putut salva în baza de date."); return; }
    setSaved(!saved);
    showToast(!saved ? "Salvat în Lista mea" : "Scos din Lista mea");
  }
  async function toggleLiked() {
    if (!user) { showToast("Intră în cont ca să dai like."); return; }
    const { error } = await saveLike(user.id, s.id, !liked);
    if (error) { showToast("Nu am putut salva în baza de date."); return; }
    setLiked(!liked);
  }
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  async function play(ep) {
    if (!user) { showToast("Creează cont ca să vezi episoadele. Trailerul e gratuit."); return; }
    if (!ep.src) { showToast(`Episodul ${ep.n} se filmează acum. Revino mâine!`); return; }
    if (vip || unlocked.includes(ep.n)) {
      setCurrent(ep); setView("player");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const { data, error } = await supabase.rpc("unlock_episode", { p_series_id: s.id, p_episode_n: ep.n });
    if (error) {
      showToast(error.message.includes("insufficient_coins")
        ? "Nu ai destule monede. Ia un pachet de pe pagina principală."
        : `Episodul ${ep.n} se filmează acum. Revino mâine!`);
      return;
    }
    setCoins(data);
    setUnlocked([...unlocked, ep.n]);
    setCurrent(ep); setView("player");
    showToast(`Episodul ${ep.n} deblocat! -${ep.coins} monede`);
  }

  return (
    <main>
      <header>
        <Link href="/" className="logo">SERIAL<span>EO</span></Link>
        <div className="coins">🪙 {coins ?? "…"}</div>
      </header>

      {view === "menu" ? (
        <div className="playerWrap">
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden" }}>
            <img src={s.poster} alt={s.title} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", objectPosition: "center 18%", filter: "brightness(.75)" }} />
            {trailer ? (
              <video className="main" src={s.trailer} controls autoPlay playsInline style={{ position: "absolute", inset: 0 }} onEnded={() => setTrailer(false)} />
            ) : (
            <button onClick={() => setTrailer(true)} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, background: "transparent", border: 0, color: "#fff", cursor: "pointer" }}>
              <span style={{ width: 76, height: 76, borderRadius: 99, background: "rgba(255,255,255,.92)", color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>▶</span>
              <span style={{ fontWeight: 900, fontSize: 18 }}>Trailer</span>
              <span style={{ color: "#e2e8f0", fontSize: 14 }}>Gratuit pentru toată lumea</span>
            </button>
            )}
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 900, marginTop: 22, lineHeight: 1.1 }}>{s.title}</h1>
          <p style={{ color: "#9a9aad", marginTop: 8 }}>{s.genre} · 2026 · 16+ · {s.totalEpisodes} episoade · HD</p>
          <p style={{ fontSize: 17, lineHeight: 1.6, marginTop: 14, maxWidth: 720 }}>{s.synopsis}</p>
          <div className="actions">
            <button className={liked ? "on" : ""} onClick={toggleLiked}>❤️ {liked ? "34,2K" : "34,1K"}</button>
            <button className={saved ? "on" : ""} onClick={toggleSaved}>🔖 Lista mea</button>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("Link copiat! Trimite-l prietenilor."); }}>↗ Distribuie</button>
          </div>
          <h2 style={{ marginTop: 30, fontSize: 24, fontWeight: 900 }}>Sezonul 1</h2>
          <p style={{ color: "#9a9aad", marginTop: 6 }}>90 de monede cadou după verificarea contului cu codul primit pe email · 30 de monede/episod · VIP nelimitat</p>
          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            {[0, 1, 2].map((r) => (
              <button key={r} onClick={() => setRange(r)} className={range === r ? "proBtnWhite" : "proBtnGray"}>{r * 10 + 1}–{Math.min(s.totalEpisodes, r * 10 + 10)}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
            {Array.from({ length: Math.min(10, s.totalEpisodes - range * 10) }, (_, k) => { const i = range * 10 + k;
              const ep = s.episodes.find((e) => e.n === i + 1) || { n: i + 1, title: "În curând", duration: "1:00", coins: 30 };
              const open = !!user && (vip || unlocked.includes(ep.n));
              return (
                <button key={ep.n} onClick={() => play(ep)} style={{ display: "flex", alignItems: "center", gap: 16, textAlign: "left", background: "#141a24", border: "1px solid #232c3d", borderRadius: 14, padding: "12px 16px", color: "#fff", cursor: "pointer" }}>
                  <img src={s.poster} alt="" style={{ width: 54, height: 76, objectFit: "cover", objectPosition: "center 15%", borderRadius: 8 }} />
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontWeight: 800, fontSize: 16 }}>{ep.n}. {ep.title}</span>
                    <span style={{ display: "block", color: "#9a9aad", marginTop: 4, fontSize: 14 }}>{ep.duration} · {ep.src ? (open ? "Deblocat" : "30 de monede") : "Se filmează acum"}</span>
                  </span>
                  <span style={{ fontSize: 20 }}>{open ? "▶" : "🔒"}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
      <div className="playerWrap">
        <button className="proBtnGray" onClick={() => setView("menu")} style={{ marginBottom: 14 }}>← Episoade</button>
        {authChecked && (!user || (!vip && !unlocked.includes(current.n))) ? (
          <div style={{ position: "relative", borderRadius: 16, overflow: "hidden" }}>
            <img src={s.poster} alt={s.title} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", objectPosition: "center 18%", filter: "brightness(.55)" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center", padding: 20 }}>
              <div style={{ fontSize: 46 }}>🔒</div>
              <div style={{ fontWeight: 900, fontSize: 22, color: "#fff" }}>{user ? "Deblochează episodul cu 30 de monede sau VIP" : "Episodul se vede doar cu cont"}</div>
              <div style={{ color: "#e2e8f0" }}>{user ? `Ai ${coins ?? "…"} monede. Alege episodul din grilă ca să-l deblochezi.` : "Creează cont gratis și primești 90 de monede după verificarea contului cu codul primit pe email — primele 3 episoade cadou."}</div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
                {user ? (
                  <button className="proBtnWhite" onClick={() => play(current)}>🔓 Deblochează cu 30 de monede</button>
                ) : (<>
                  <a href="/register" className="proBtnWhite">Creează cont gratis</a>
                  <a href="/login" className="proBtnGray">Am deja cont</a>
                </>)}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <video key={current.n} className="main" src={current.src} poster="/poster1.jpg" controls autoPlay playsInline
              onTimeUpdate={(e) => { if (user && Math.floor(e.currentTarget.currentTime) % 5 === 0) saveProgress(user.id, s.id, current.n, e.currentTarget.currentTime); }}
              onEnded={() => {
                const next = s.episodes.find((e) => e.n === current.n + 1);
                if (next) play(next);
              }} />
            {user && unlocked.includes(current.n) && (
              <button title="Reblochează episodul" onClick={async () => {
                const { error } = await supabase.rpc("relock_episode", { p_series_id: s.id, p_episode_n: current.n });
                if (error) { showToast("Nu am putut rebloca episodul."); return; }
                setUnlocked(unlocked.filter((n) => n !== current.n));
                showToast("Episod reblocat. Deblocarea va costa din nou 30 de monede.");
              }} style={{ position: "absolute", top: 12, right: 12, zIndex: 5, background: "rgba(0,0,0,.65)", color: "#fff", border: "1px solid rgba(255,255,255,.35)", borderRadius: 99, width: 46, height: 46, fontSize: 22, cursor: "pointer" }}>🔓</button>
            )}
          </div>
        )}
        <h2 style={{ marginTop: 16 }}>{s.title}</h2>
        <p style={{ color: "#9a9aad", marginTop: 6 }}>
          Episodul {current.n}: {current.title} · {s.genre}
        </p>
        <div className="actions">
          <button className={liked ? "on" : ""} onClick={toggleLiked}>❤️ {liked ? "34,2K" : "34,1K"}</button>
          <button className={saved ? "on" : ""} onClick={toggleSaved}>🔖 Salvează</button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast("Link copiat! Trimite-l prietenilor."); }}>↗ Distribuie</button>
        </div>

        <div className="epSheet">
          <div className="epSheetHead">
            <img src={s.poster} alt="" />
            <div>
              <div className="epSheetTitle">{s.title}</div>
              <div className="v3Muted">{s.totalEpisodes} episoade · Sezonul 1</div>
            </div>
          </div>
          <div className="epRanges"><span className="active">1–30</span><span>31–50</span></div>
          <div className="epGrid">
            {Array.from({ length: s.totalEpisodes }, (_, i) => {
              const ep = s.episodes.find((e) => e.n === i + 1) || { n: i + 1, title: "În curând", duration: "1:00", coins: 30 };
              const open = !!user && (vip || unlocked.includes(ep.n));
              return (
                <button key={ep.n} className={`epCell ${current.n === ep.n ? "active" : ""}`} onClick={() => play(ep)} title={ep.title}>
                  {open ? ep.n : `🔒 ${ep.n}`}
                </button>
              );
            })}
          </div>
        </div>
        <p style={{ color: "#9a9aad", marginTop: 14, fontSize: 14 }}>
          Episoadele noi apar zilnic. Activează notificările ca să nu pierzi niciun cliffhanger.
        </p>
      </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
