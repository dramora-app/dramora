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

  if (!checked) return <main className="pro" style={{ padding: 44 }}>Se încarcă…</main>;

  if (!user) {
    return (
      <main className="pro" style={{ padding: 44 }}>
        <Link href="/" className="proLogo">SERIALEO</Link>
        <h1 style={{ fontSize: 32, fontWeight: 900, marginTop: 26 }}>Nu ești conectat</h1>
        <p className="proMuted" style={{ margin: "12px 0 24px" }}>Intră în cont ca monedele și episoadele tale să rămână salvate.</p>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/login" className="proBtnWhite">Intră în cont</Link>
          <Link href="/register" className="proBtnGray">Creează cont</Link>
        </div>
      </main>
    );
  }

  const saved = series.filter((s) => data?.myList?.includes(s.id));
  const vipActive = data?.vipUntil && new Date(data.vipUntil) > new Date();
  const row = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "16px 0", borderBottom: "1px solid #1e293b", flexWrap: "wrap" };
  const card = { background: "#11161f", border: "1px solid #1e293b", borderRadius: 16, padding: "6px 22px", marginTop: 14 };
  const input = { background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "11px 13px" };

  return (
    <main className="pro">
      <header className="proNav" style={{ position: "static" }}>
        <Link href="/" className="proLogo">SERIALEO</Link>
        <nav className="proLinks"><Link href="/">Acasă</Link><Link href="/search">Caută</Link><Link href="/notifications">Notificări</Link></nav>
        <div className="proRight"><span className="proCoins">🪙 {data?.coins ?? "–"}</span></div>
      </header>

      <section className="proSection" style={{ maxWidth: 860 }}>
        <h2 style={{ fontSize: 32 }}>Cont</h2>
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap", marginTop: 8 }}>
          {data?.avatar ? <img src={data.avatar} alt="Avatar" style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover" }} /> : <div className="proAvatar" style={{ width: 64, height: 64, fontSize: 26, borderRadius: 12 }}>{user.email[0].toUpperCase()}</div>}
          <div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>{user.email}</div>
            <div className="proMuted">Membru din {new Date(user.created_at).toLocaleDateString("ro-RO")}</div>
          </div>
          <button className="proBtnGray" style={{ marginLeft: "auto" }} onClick={() => refresh(user)}>↻ Reîncarcă soldul</button>
        </div>

        <h3 style={{ marginTop: 28, fontSize: 20, fontWeight: 900 }}>Alege-ți avatarul</h3>
        <div style={{ display: "flex", gap: 14, marginTop: 14, flexWrap: "wrap" }}>
          {[1,2,3,4,5].map((n) => {
            const src = `/avatars/avatar-${n}.jpg`;
            const active = data?.avatar === src;
            return (
              <button key={n} onClick={async () => {
                const { error } = await supabase.rpc("set_avatar", { p_avatar: src });
                if (error) { setMsg("Nu am putut salva avatarul în baza de date."); return; }
                setData({ ...data, avatar: src });
                setMsg("Avatar salvat în cont.");
              }} style={{ padding: 0, border: active ? "3px solid #38bdf8" : "3px solid transparent", borderRadius: 16, background: "transparent", cursor: "pointer" }}>
                <img src={src} alt={`Avatar ${n}`} style={{ width: 84, height: 84, borderRadius: 13, objectFit: "cover", display: "block" }} />
              </button>
            );
          })}
        </div>

        <div className="v3Pricing" style={{ maxWidth: "none", marginTop: 24 }}>
          <div className="v3Price"><div className="v3Big">🪙 {data?.coins ?? "–"}</div><div className="proMuted">Monedele mele</div></div>
          <div className="v3Price"><div className="v3Big">{vipActive ? "👑 VIP" : "Gratuit"}</div><div className="proMuted">{vipActive ? `Până la ${new Date(data.vipUntil).toLocaleDateString("ro-RO")}` : "Planul meu"}</div></div>
          <div className="v3Price"><div className="v3Big">{data?.unlocked?.length ?? 0}</div><div className="proMuted">Episoade deblocate</div></div>
        </div>
        {msg && <p style={{ marginTop: 14, color: "#4ade80" }}>{msg}</p>}

        <h2 style={{ marginTop: 38 }}>Abonament și monede</h2>
        <div style={card}>
          <div style={row}><div><b>Plan curent</b><div className="proMuted">{vipActive ? `VIP nelimitat până la ${new Date(data.vipUntil).toLocaleDateString("ro-RO")}` : "Gratuit — episoade cu monede"}</div></div>
            <Link href="/#monede" className="proBtnWhite" style={{ padding: "10px 18px", fontSize: 14 }}>Schimbă planul</Link></div>
          <div style={row}><div><b>Cumpără monede</b><div className="proMuted">300 monede / 19,99 lei · 900 monede / 44,99 lei</div></div>
            <Link href="/#monede" className="proBtnGray" style={{ padding: "10px 18px", fontSize: 14 }}>Vezi pachetele</Link></div>
          <div style={{ ...row, borderBottom: 0 }}><div><b>Istoric deblocări</b><div className="proMuted">{data?.unlocked?.length ? data.unlocked.join(" · ") : "Niciun episod deblocat încă"}</div></div></div>
        </div>

        <h2 style={{ marginTop: 38 }}>Setări de redare</h2>
        <div style={card}>
          <div style={row}><div><b>Redare automată episod următor</b></div>
            <button className="proBtnGray" style={{ padding: "9px 16px", fontSize: 14 }} onClick={() => savePrefs({ ...prefs, autoplay: !prefs.autoplay })}>{prefs.autoplay ? "Pornit" : "Oprit"}</button></div>
          <div style={row}><div><b>Calitate video</b></div>
            <select value={prefs.quality} onChange={(e) => savePrefs({ ...prefs, quality: e.target.value })} style={input}>
              <option>Auto</option><option>HD 720p</option><option>Full HD 1080p</option><option>Economisire date</option>
            </select></div>
          <div style={{ ...row, borderBottom: 0 }}><div><b>Limba subtitrărilor</b></div>
            <select value={prefs.lang} onChange={(e) => savePrefs({ ...prefs, lang: e.target.value })} style={input}>
              <option>Română</option><option>English</option><option>Fără subtitrări</option>
            </select></div>
        </div>

        <h2 style={{ marginTop: 38 }}>Notificări</h2>
        <div style={card}>
          <div style={{ ...row, borderBottom: 0 }}><div><b>Episod nou / oferte</b><div className="proMuted">Te anunțăm când apare ceva nou</div></div>
            <button className="proBtnGray" style={{ padding: "9px 16px", fontSize: 14 }} onClick={() => savePrefs({ ...prefs, notif: !prefs.notif })}>{prefs.notif ? "Pornit" : "Oprit"}</button></div>
        </div>

        <h2 style={{ marginTop: 38 }}>Securitate</h2>
        <div style={card}>
          <div style={row}><div><b>Schimbă parola</b></div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="parolă nouă" style={input} />
              <button className="proBtnWhite" style={{ padding: "10px 18px", fontSize: 14 }} onClick={async () => {
                if (newPass.length < 6) { setMsg("Parola trebuie să aibă minim 6 caractere."); return; }
                const { error } = await supabase.auth.updateUser({ password: newPass });
                setMsg(error ? "Eroare: " + error.message : "Parola a fost schimbată.");
                setNewPass("");
              }}>Schimbă</button>
            </div></div>
          <div style={{ ...row, borderBottom: 0 }}><div><b>Deconectare</b><div className="proMuted">Ieși din cont pe acest dispozitiv</div></div>
            <button className="proBtnGray" style={{ padding: "10px 18px", fontSize: 14 }} onClick={async () => { await signOut(); window.location.href = "/"; }}>Deconectează-te</button></div>
        </div>

        <h2 style={{ marginTop: 38 }}>Lista mea</h2>
        {saved.length === 0 ? <p className="proMuted">Încă nimic salvat.</p> : (
          <div className="proThumbRow">
            {saved.map((s) => (
              <Link key={s.id} href={`/serie/${s.id}`} className="proThumb">
                <img src={s.poster} alt={s.title} />
                <div className="proThumbTitle">{s.title}</div>
                <div className="proMuted">{s.genre}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <div style={{ height: 50 }} />
    </main>
  );
}
