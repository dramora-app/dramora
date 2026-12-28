"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { series } from "../../lib/data";
import { supabase } from "../../lib/supabase";
import { getUser, signOut, loadRemote } from "../../lib/store";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [checked, setChecked] = useState(false);
  const [msg, setMsg] = useState("");
  const [newPass, setNewPass] = useState("");
  const [prefs, setPrefs] = useState({ autoplay: true, notif: true, quality: "Auto", lang: "Română" });
  const [tab, setTab] = useState("prezentare");

  async function refresh(u) {
    if (u) { const d = await loadRemote(u.id); setData(d); if (d.prefs) setPrefs(d.prefs); }
  }
  useEffect(() => {
    getUser().then(async (u) => { setUser(u); setChecked(true); refresh(u); });
    const onFocus = () => getUser().then(refresh);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);
  async function savePrefs(next) {
    setPrefs(next);
    const { error } = await supabase.rpc("set_prefs", { p_prefs: next });
    setMsg(error ? "Eroare la salvare." : "Setări salvate în cont.");
  }

  const S = {
    page: { minHeight: "100svh", background: "radial-gradient(1000px 500px at 80% -10%, rgba(14,165,233,.18), transparent 60%), #0a0e14", color: "#fff" },
    wrap: { maxWidth: 1180, margin: "0 auto", padding: "0 22px 70px" },
    nav: { display: "flex", alignItems: "center", gap: 28, padding: "20px 0" },
    logo: { display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 900, letterSpacing: 1, fontSize: 20 },
    hero: { position: "relative", overflow: "hidden", borderRadius: 24, border: "1px solid rgba(56,189,248,.25)", background: "linear-gradient(120deg, rgba(14,165,233,.22), rgba(10,14,20,.9) 55%)", padding: "34px 34px 30px", boxShadow: "0 30px 80px rgba(0,0,0,.55)" },
    card: { background: "rgba(17,22,31,.92)", border: "1px solid #1e293b", borderRadius: 18, padding: 24, boxShadow: "0 18px 50px rgba(0,0,0,.35)" },
    stat: { background: "rgba(10,14,20,.72)", border: "1px solid rgba(148,163,184,.22)", borderRadius: 16, padding: "20px 22px", backdropFilter: "blur(10px)" },
    muted: { color: "#94a3b8" },
    row: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "16px 0", borderBottom: "1px solid #1e293b", flexWrap: "wrap" },
    input: { background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "11px 13px" },
    tab: (a) => ({ padding: "11px 18px", borderRadius: 999, cursor: "pointer", fontWeight: 800, fontSize: 14, border: a ? "1px solid #38bdf8" : "1px solid #1e293b", background: a ? "rgba(14,165,233,.18)" : "rgba(17,22,31,.9)", color: "#fff" }),
    toggle: (on) => ({ width: 56, height: 30, borderRadius: 999, border: 0, cursor: "pointer", background: on ? "#0ea5e9" : "#334155", position: "relative", flexShrink: 0 }),
    knob: (on) => ({ position: "absolute", top: 3, left: on ? 29 : 3, width: 24, height: 24, borderRadius: "50%", background: "#fff", transition: "left .2s" }),
  };

  if (!checked) return <main className="pro" style={{ padding: 44 }}>Se încarcă…</main>;
  if (!user) return (
    <main className="pro" style={{ ...S.page, padding: 44 }}>
      <Link href="/" style={S.logo}><img src="/logo.webp" alt="" style={{ width: 40, height: 40, borderRadius: 10 }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></Link>
      <h1 style={{ fontSize: 36, fontWeight: 900, marginTop: 40 }}>Nu ești conectat</h1>
      <p style={{ ...S.muted, margin: "12px 0 24px" }}>Intră în cont ca monedele și episoadele tale să rămână salvate.</p>
      <div style={{ display: "flex", gap: 12 }}><Link href="/login" className="proBtnWhite">Intră în cont</Link><Link href="/register" className="proBtnGray">Creează cont</Link></div>
    </main>
  );

  const saved = series.filter((s) => data?.myList?.includes(s.id));
  const vipActive = data?.vipUntil && new Date(data.vipUntil) > new Date();
  const progress = data?.progress || [];
  const cont = progress.map((p) => ({ ...p, s: series.find((x) => x.id === p.series_id) })).filter((p) => p.s);
  const tabs = [["prezentare", "Prezentare"], ["lista", "Lista mea"], ["abonament", "Abonament și monede"], ["setari", "Setări"]];

  return (
    <main className="pro" style={S.page}>
      <div style={S.wrap}>
        <header style={S.nav}>
          <Link href="/" style={S.logo}><img src="/logo.webp" alt="Serialeo" style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></Link>
          <nav className="proLinks" style={{ display: "flex", gap: 22 }}><Link href="/">Acasă</Link><Link href="/search">Caută</Link><Link href="/notifications">Notificări</Link></nav>
          <div style={{ marginLeft: "auto", display: "flex", gap: 12, alignItems: "center" }}>
            <span className="proCoins">🪙 {data?.coins ?? "–"}</span>
            {vipActive && <span style={{ background: "linear-gradient(90deg,#f59e0b,#facc15)", color: "#1a1200", fontWeight: 900, padding: "6px 12px", borderRadius: 999, fontSize: 13 }}>👑 VIP</span>}
          </div>
        </header>

        <section style={S.hero}>
          <img src="/auth-bg.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: .35 }} />
          <div style={{ position: "relative", display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
            {data?.avatar ? <img src={data.avatar} alt="Avatar" style={{ width: 96, height: 96, borderRadius: 22, objectFit: "cover", border: "3px solid #38bdf8", boxShadow: "0 16px 40px rgba(0,0,0,.6)" }} />
              : <div style={{ width: 96, height: 96, borderRadius: 22, background: "#0ea5e9", display: "grid", placeItems: "center", fontSize: 40, fontWeight: 900 }}>{user.email[0].toUpperCase()}</div>}
            <div style={{ minWidth: 240 }}>
              <div style={{ fontSize: 13, letterSpacing: 2, color: "#38bdf8", fontWeight: 900 }}>CONTUL MEU</div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4, wordBreak: "break-all" }}>{user.email}</div>
              <div style={S.muted}>Membru din {new Date(user.created_at).toLocaleDateString("ro-RO")} · {vipActive ? `VIP până la ${new Date(data.vipUntil).toLocaleDateString("ro-RO")}` : "Plan gratuit"}</div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/checkout?pack=coins900" className="proBtnWhite" style={{ padding: "13px 20px" }}>🪙 Cumpără monede</Link>
              {!vipActive && <Link href="/checkout?pack=vip" className="proBtnGray" style={{ padding: "13px 20px" }}>👑 Treci la VIP</Link>}
            </div>
          </div>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginTop: 28 }}>
            <div style={S.stat}><div style={{ fontSize: 30, fontWeight: 900 }}>🪙 {data?.coins ?? "–"}</div><div style={S.muted}>Monede disponibile</div></div>
            <div style={S.stat}><div style={{ fontSize: 30, fontWeight: 900 }}>{vipActive ? "👑 VIP" : "Gratuit"}</div><div style={S.muted}>{vipActive ? "Acces nelimitat" : "Episoade cu monede"}</div></div>
            <div style={S.stat}><div style={{ fontSize: 30, fontWeight: 900 }}>{data?.unlocked?.length ?? 0}</div><div style={S.muted}>Episoade deblocate</div></div>
            <div style={S.stat}><div style={{ fontSize: 30, fontWeight: 900 }}>{saved.length}</div><div style={S.muted}>În lista mea</div></div>
          </div>
        </section>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
          {tabs.map(([k, label]) => <button key={k} style={S.tab(tab === k)} onClick={() => setTab(k)}>{label}</button>)}
          <button style={{ ...S.tab(false), marginLeft: "auto" }} onClick={() => refresh(user)}>↻ Reîncarcă soldul</button>
        </div>
        {msg && <p style={{ marginTop: 16, color: "#4ade80", fontWeight: 700 }}>{msg}</p>}

        {tab === "prezentare" && (
          <div style={{ display: "grid", gap: 22, marginTop: 22 }}>
            {cont.length > 0 && <section style={S.card}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Continuă vizionarea</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 16, marginTop: 16 }}>
                {cont.map((p) => <Link key={p.series_id} href={`/serie/${p.series_id}?ep=${p.episode_n}&t=${Math.floor(p.position_seconds || 0)}`} style={{ display: "block" }}>
                  <img src={p.s.poster} alt={p.s.title} style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", objectPosition: "center top", borderRadius: 14 }} />
                  <div style={{ fontWeight: 800, marginTop: 8 }}>{p.s.title}</div><div style={S.muted}>▶ Ep. {p.episode_n}</div></Link>)}
              </div></section>}
            <section style={S.card}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Avatarul meu</h2>
              <p style={{ ...S.muted, marginTop: 6 }}>Alege imaginea care apare în contul tău.</p>
              <div style={{ display: "flex", gap: 14, marginTop: 16, flexWrap: "wrap" }}>
                {[1,2,3,4,5].map((n) => { const src = `/avatars/avatar-${n}.jpg`; const active = data?.avatar === src; return (
                  <button key={n} onClick={async () => { const { error } = await supabase.rpc("set_avatar", { p_avatar: src }); if (error) { setMsg("Nu am putut salva avatarul."); return; } setData({ ...data, avatar: src }); setMsg("Avatar salvat în cont."); }}
                    style={{ padding: 0, border: active ? "3px solid #38bdf8" : "3px solid transparent", borderRadius: 18, background: "transparent", cursor: "pointer" }}>
                    <img src={src} alt={`Avatar ${n}`} style={{ width: 92, height: 92, borderRadius: 15, objectFit: "cover", display: "block" }} /></button>); })}
              </div></section>
          </div>
        )}

        {tab === "lista" && (
          <section style={{ ...S.card, marginTop: 22 }}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Lista mea</h2>
            {saved.length === 0 ? <p style={{ ...S.muted, marginTop: 12 }}>Încă nimic salvat. Apasă „+ Lista mea” pe un serial.</p> : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 16, marginTop: 16 }}>
                {saved.map((s) => <Link key={s.id} href={`/serie/${s.id}`}><img src={s.poster} alt={s.title} style={{ width: "100%", aspectRatio: "2/3", objectFit: "cover", objectPosition: "center top", borderRadius: 14 }} />
                  <div style={{ fontWeight: 800, marginTop: 8 }}>{s.title}</div><div style={S.muted}>{s.genre}</div></Link>)}
              </div>)}
          </section>
        )}

        {tab === "abonament" && (
          <section style={{ ...S.card, marginTop: 22 }}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Abonament și monede</h2>
            <div style={S.row}><div><b>Plan curent</b><div style={S.muted}>{vipActive ? `VIP nelimitat până la ${new Date(data.vipUntil).toLocaleDateString("ro-RO")}` : "Gratuit — episoade cu monede"}</div></div>
              <Link href="/checkout?pack=vip" className="proBtnWhite" style={{ padding: "11px 18px", fontSize: 14 }}>{vipActive ? "Reînnoiește VIP" : "Treci la VIP · 39,99 lei/lună"}</Link></div>
            <div style={S.row}><div><b>300 monede</b><div style={S.muted}>10 episoade · nu expiră</div></div>
              <Link href="/checkout?pack=coins300" className="proBtnGray" style={{ padding: "11px 18px", fontSize: 14 }}>19,99 lei</Link></div>
            <div style={S.row}><div><b>900 monede</b><div style={S.muted}>30 de episoade · cel mai avantajos</div></div>
              <Link href="/checkout?pack=coins900" className="proBtnGray" style={{ padding: "11px 18px", fontSize: 14 }}>44,99 lei</Link></div>
            <div style={{ ...S.row, borderBottom: 0 }}><div><b>Istoric deblocări</b><div style={S.muted}>{data?.unlocked?.length ? data.unlocked.join(" · ") : "Niciun episod deblocat încă"}</div></div></div>
          </section>
        )}

        {tab === "setari" && (
          <div style={{ display: "grid", gap: 22, marginTop: 22 }}>
            <section style={S.card}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Redare și notificări</h2>
              <div style={S.row}><div><b>Redare automată episod următor</b></div>
                <button aria-label="Autoplay" style={S.toggle(prefs.autoplay)} onClick={() => savePrefs({ ...prefs, autoplay: !prefs.autoplay })}><span style={S.knob(prefs.autoplay)} /></button></div>
              <div style={S.row}><div><b>Notificări episod nou / oferte</b></div>
                <button aria-label="Notificări" style={S.toggle(prefs.notif)} onClick={() => savePrefs({ ...prefs, notif: !prefs.notif })}><span style={S.knob(prefs.notif)} /></button></div>
              <div style={S.row}><div><b>Calitate video</b></div>
                <select value={prefs.quality} onChange={(e) => savePrefs({ ...prefs, quality: e.target.value })} style={S.input}><option>Auto</option><option>HD 720p</option><option>Full HD 1080p</option><option>Economisire date</option></select></div>
              <div style={{ ...S.row, borderBottom: 0 }}><div><b>Limba subtitrărilor</b></div>
                <select value={prefs.lang} onChange={(e) => savePrefs({ ...prefs, lang: e.target.value })} style={S.input}><option>Română</option><option>English</option><option>Fără subtitrări</option></select></div>
            </section>
            <section style={S.card}><h2 style={{ fontSize: 22, fontWeight: 900 }}>Securitate</h2>
              <div style={S.row}><div><b>Schimbă parola</b><div style={S.muted}>Minim 6 caractere</div></div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="parolă nouă" style={S.input} />
                  <button className="proBtnWhite" style={{ padding: "11px 18px", fontSize: 14 }} onClick={async () => { if (newPass.length < 6) { setMsg("Parola trebuie să aibă minim 6 caractere."); return; } const { error } = await supabase.auth.updateUser({ password: newPass }); setMsg(error ? "Eroare: " + error.message : "Parola a fost schimbată."); setNewPass(""); }}>Schimbă</button>
                </div></div>
              <div style={{ ...S.row, borderBottom: 0 }}><div><b>Deconectare</b><div style={S.muted}>Ieși din cont pe acest dispozitiv</div></div>
                <button className="proBtnGray" style={{ padding: "11px 18px", fontSize: 14 }} onClick={async () => { await signOut(); window.location.href = "/"; }}>Deconectează-te</button></div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
