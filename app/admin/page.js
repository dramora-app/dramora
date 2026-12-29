"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { getUser, signIn, signOut, loadRemote } from "../../lib/store";
import { series } from "../../lib/data";


export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState(300);
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const [coupons, setCoupons] = useState([]);
  const [cpCode, setCpCode] = useState("");
  const [cpPercent, setCpPercent] = useState(20);
  const [cpMax, setCpMax] = useState("");
  const [cpDays, setCpDays] = useState("");
  const [heroId, setHeroId] = useState(series[0].id);
  const [heroPos, setHeroPos] = useState({ x: 50, y: 12, zoom: 1 });
  const [heroSettings, setHeroSettings] = useState({});
  const dragRef = { current: null };

  async function refresh() {
    const [u, s] = await Promise.all([
      supabase.rpc("admin_list_users"),
      supabase.rpc("admin_stats"),
    ]);
    if (u.data) setUsers(u.data);
    if (s.data?.[0]) setStats(s.data[0]);
    if (u.error) setMsg("Eroare: " + u.error.message);
    const cp = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    if (cp.data) setCoupons(cp.data);
    const hs = await supabase.from("hero_settings").select("*");
    if (hs.data) setHeroSettings(Object.fromEntries(hs.data.map((r) => [r.series_id, r])));
  }

  const [role, setRole] = useState(null);
  useEffect(() => {
    getUser().then(async (u) => {
      setUser(u);
      if (u) {
        const { data: adm } = await supabase.rpc("is_admin");
        const remote = await loadRemote(u.id);
        const r = adm || remote.role === "admin" ? "admin" : "user";
        setRole(r);
        if (r === "admin") refresh();
      } else setRole("user");
    });
  }, []);

  useEffect(() => {
    const s = heroSettings[heroId];
    setHeroPos(s ? { x: s.pos_x, y: s.pos_y, zoom: Number(s.zoom) } : { x: 50, y: 12, zoom: 1 });
  }, [heroId, heroSettings]);
  async function saveHero() {
    const { error } = await supabase.rpc("admin_set_hero", { p_series_id: heroId, p_pos_x: Math.round(heroPos.x), p_pos_y: Math.round(heroPos.y), p_zoom: heroPos.zoom });
    setMsg(error ? "Eroare: " + error.message : "Încadrare hero salvată. Se vede pe site.");
    refresh();
  }
  async function addCoins(target, amt) {
    const { data, error } = await supabase.rpc("admin_add_coins", { target_email: target, amount: amt ?? Number(amount) });
    setMsg(error ? "Eroare: " + error.message : `${target} are acum ${data} monede.`);
    refresh();
  }

  async function removeVip(target) {
    const { error } = await supabase.rpc("admin_remove_vip", { target_email: target });
    setMsg(error ? "Eroare: " + error.message : `VIP scos pentru ${target}.`);
    refresh();
  }
  async function grantVip(target) {
    const { data, error } = await supabase.rpc("admin_grant_vip", { target_email: target, days: Number(days) });
    setMsg(error ? "Eroare: " + error.message : `VIP pentru ${target} până la ${new Date(data).toLocaleDateString("ro-RO")}.`);
    refresh();
  }

  if (!user) {
    return (
      <main className="pro" style={{ padding: 44 }}>
        <h1 style={{ fontSize: 34, fontWeight: 900 }}>Admin Serialeo</h1>
        <p className="proMuted" style={{ margin: "14px 0 22px" }}>Conectează-te cu contul de admin.</p>
        <button className="proBtnWhite" onClick={async () => {
          const e = window.prompt("Email admin:");
          if (!e) return;
          const { error } = await signIn(e);
          setMsg(error ? "Eroare: " + error.message : "Linkul de conectare a fost trimis pe email.");
        }}>Intră în cont</button>
        {msg && <p style={{ marginTop: 16 }}>{msg}</p>}
      </main>
    );
  }

  if (role !== "admin") {
    return (
      <main className="pro" style={{ padding: 44 }}>
        <h1 style={{ fontSize: 34, fontWeight: 900 }}>Acces interzis</h1>
        <p className="proMuted" style={{ margin: "14px 0 22px" }}>{user.email} nu e cont de admin.</p>
        <button className="proBtnWhite" onClick={async () => { await signOut(); setUser(null); }}>Deconectează-te</button>
      </main>
    );
  }

  const visible = users.filter((u) => (u.email || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="pro">
      <header className="proNav" style={{ position: "static" }}>
        <div className="proLogo">SERIALEO <span style={{ color: "#38bdf8", fontSize: 14 }}>ADMIN</span></div>
        <nav className="proLinks"><Link href="/">← Platforma</Link></nav>
        <div className="proRight">
          <span className="proMuted">{user.email}</span>
          <button className="proBtnGray" style={{ padding: "9px 16px", fontSize: 14 }} onClick={async () => { await signOut(); setUser(null); }}>Ieși</button>
        </div>
      </header>

      <section className="proSection">
        <h2>Statistici</h2>
        <div className="v3Pricing" style={{ maxWidth: "none" }}>
          <div className="v3Price"><div className="v3Big">{stats?.total_users ?? "–"}</div><div className="proMuted">Utilizatori</div></div>
          <div className="v3Price"><div className="v3Big">{stats?.vip_users ?? "–"}</div><div className="proMuted">VIP activi</div></div>
          <div className="v3Price"><div className="v3Big">{stats?.total_coins ?? "–"}</div><div className="proMuted">Monede în circulație</div></div>
          <div className="v3Price"><div className="v3Big">{stats?.total_unlocked ?? "–"}</div><div className="proMuted">Episoade deblocate</div></div>
        </div>
      </section>

      <section className="proSection">
        <h2>Acțiuni rapide</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email utilizator"
            style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", minWidth: 260 }} />
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
            style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: 110 }} />
          <button className="proBtnWhite" onClick={() => email && addCoins(email)}>Adaugă monede</button>
          <button className="proBtnGray" onClick={() => email && addCoins(email, -Math.abs(Number(amount)))}>Scade monede</button>
          <input type="number" value={days} onChange={(e) => setDays(e.target.value)}
            style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: 90 }} />
          <button className="proBtnGray" onClick={() => email && grantVip(email)}>Oferă VIP (zile)</button>
          <button className="proBtnGray" onClick={() => email && removeVip(email)}>Scoate VIP</button>
        </div>
        {msg && <p style={{ marginTop: 14, color: "#4ade80" }}>{msg}</p>}
      </section>

      <section className="proSection">
        <h2>Utilizatori ({visible.length})</h2>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Caută după email…"
          style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: "100%", maxWidth: 420, marginBottom: 16 }} />
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", color: "#94a3b8", borderBottom: "1px solid #1e293b" }}>
                <th style={{ padding: 10 }}>Email</th><th style={{ padding: 10 }}>Monede</th>
                <th style={{ padding: 10 }}>VIP până la</th><th style={{ padding: 10 }}>Deblocate</th>
                <th style={{ padding: 10 }}>Cont din</th><th style={{ padding: 10 }}>Acțiuni</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} style={{ borderBottom: "1px solid #141a24" }}>
                  <td style={{ padding: 10 }}>{u.email}</td>
                  <td style={{ padding: 10 }}>🪙 {u.coins}</td>
                  <td style={{ padding: 10 }}>{u.vip_until && new Date(u.vip_until) > new Date() ? "👑 " + new Date(u.vip_until).toLocaleDateString("ro-RO") : "—"}</td>
                  <td style={{ padding: 10 }}>{u.unlocked_count}</td>
                  <td style={{ padding: 10 }}>{new Date(u.created_at).toLocaleDateString("ro-RO")}</td>
                  <td style={{ padding: 10, whiteSpace: "nowrap" }}>
                    <button className="proBtnWhite" style={{ padding: "7px 13px", fontSize: 13, marginRight: 8 }} onClick={() => addCoins(u.email)}>+{amount} 🪙</button>
                    <button className="proBtnGray" style={{ padding: "7px 13px", fontSize: 13, marginRight: 8 }} onClick={() => addCoins(u.email, -Math.abs(Number(amount)))}>-{amount} 🪙</button>
                    <button className="proBtnGray" style={{ padding: "7px 13px", fontSize: 13, marginRight: 8 }} onClick={() => grantVip(u.email)}>VIP {days}z</button>
                    <button className="proBtnGray" style={{ padding: "7px 13px", fontSize: 13 }} onClick={() => removeVip(u.email)}>Scoate VIP</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <p className="proMuted" style={{ marginTop: 14 }}>Niciun utilizator încă. Primul cont creat apare aici.</p>}
        </div>
      </section>


      <section className="proSection">
        <h2>🎟️ Cupoane de reducere</h2>
        <p className="proMuted" style={{ marginBottom: 14 }}>Creează un cod, clientul îl introduce la checkout și primește reducerea la monede sau VIP.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <input value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="COD (ex: BINEAI VENIT20)" style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", minWidth: 220, textTransform: "uppercase" }} />
          <button className="proBtnGray" onClick={() => setCpCode("SERIALEO" + Math.random().toString(36).slice(2, 7).toUpperCase())}>🎲 Generează</button>
          <label className="proMuted">Reducere % <input type="number" min="1" max="100" value={cpPercent} onChange={(e) => setCpPercent(e.target.value)} style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: 90 }} /></label>
          <label className="proMuted">Max utilizări <input type="number" min="1" value={cpMax} onChange={(e) => setCpMax(e.target.value)} placeholder="∞" style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: 100 }} /></label>
          <label className="proMuted">Valabil zile <input type="number" min="1" value={cpDays} onChange={(e) => setCpDays(e.target.value)} placeholder="∞" style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", width: 100 }} /></label>
          <button className="proBtnWhite" onClick={async () => {
            if (!cpCode.trim()) { setMsg("Scrie un cod."); return; }
            const expires = cpDays ? new Date(Date.now() + Number(cpDays) * 86400000).toISOString() : null;
            const { error } = await supabase.rpc("admin_create_coupon", { p_code: cpCode.trim(), p_percent: Number(cpPercent), p_max_uses: cpMax ? Number(cpMax) : null, p_expires_at: expires });
            setMsg(error ? "Eroare: " + error.message : `Cupon ${cpCode.trim()} creat: -${cpPercent}%`);
            refresh();
          }}>Creează cupon</button>
        </div>
        <div style={{ overflowX: "auto", marginTop: 18 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead><tr style={{ textAlign: "left", color: "#94a3b8", borderBottom: "1px solid #1e293b" }}>
              <th style={{ padding: 10 }}>Cod</th><th style={{ padding: 10 }}>Reducere</th><th style={{ padding: 10 }}>Folosit</th><th style={{ padding: 10 }}>Expiră</th><th style={{ padding: 10 }}>Stare</th><th style={{ padding: 10 }}>Acțiuni</th>
            </tr></thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code} style={{ borderBottom: "1px solid #141a24", opacity: c.active ? 1 : .5 }}>
                  <td style={{ padding: 10, fontWeight: 900 }}>{c.code}</td>
                  <td style={{ padding: 10 }}>-{c.percent_off}%</td>
                  <td style={{ padding: 10 }}>{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ""}</td>
                  <td style={{ padding: 10 }}>{c.expires_at ? new Date(c.expires_at).toLocaleDateString("ro-RO") : "—"}</td>
                  <td style={{ padding: 10 }}>{c.active ? "✅ Activ" : "⛔ Oprit"}</td>
                  <td style={{ padding: 10, whiteSpace: "nowrap" }}>
                    <button className="proBtnGray" style={{ padding: "7px 13px", fontSize: 13, marginRight: 8 }} onClick={() => navigator.clipboard?.writeText(c.code)}>Copiază</button>
                    <button className="proBtnGray" style={{ padding: "7px 13px", fontSize: 13 }} onClick={async () => { await supabase.rpc("admin_toggle_coupon", { p_code: c.code, p_active: !c.active }); refresh(); }}>{c.active ? "Oprește" : "Activează"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {coupons.length === 0 && <p className="proMuted" style={{ marginTop: 14 }}>Niciun cupon încă.</p>}
        </div>
      </section>

      <section className="proSection">
        <h2>Încadrare Hero</h2>
        <p className="proMuted" style={{ marginBottom: 14 }}>Alege serialul, trage imaginea stânga-dreapta / sus-jos până arată perfect, reglează zoom-ul și salvează. Așa se va afișa pe site.</p>
        <select value={heroId} onChange={(e) => setHeroId(e.target.value)}
          style={{ background: "#1c1c1e", border: "1px solid #2c2c2e", color: "#fff", borderRadius: 10, padding: "12px 14px", marginBottom: 16, maxWidth: "100%" }}>
          {series.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <div
          onPointerDown={(e) => { dragRef.current = { sx: e.clientX, sy: e.clientY, x: heroPos.x, y: heroPos.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            const r = e.currentTarget.getBoundingClientRect();
            const dx = ((e.clientX - dragRef.current.sx) / r.width) * 100;
            const dy = ((e.clientY - dragRef.current.sy) / r.height) * 100;
            setHeroPos((p) => ({ ...p, x: Math.min(100, Math.max(0, dragRef.current.x - dx)), y: Math.min(100, Math.max(0, dragRef.current.y - dy)) }));
          }}
          onPointerUp={() => { dragRef.current = null; }}
          style={{ position: "relative", width: "100%", aspectRatio: "16/9", overflow: "hidden", borderRadius: 14, cursor: "grab", touchAction: "none", background: "#000" }}>
          <img src={(() => { const s = series.find((x) => x.id === heroId); return s?.backdrop || s?.poster; })()} alt="" draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 12%", transform: `translate(${(50-heroPos.x)*0.6}%, ${(12-heroPos.y)*0.6}%) scale(${heroPos.zoom})`, filter: "brightness(1.15) saturate(1.06)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(10,14,20,.92) 28%,rgba(10,14,20,.15) 65%),linear-gradient(0deg,#0a0e14,transparent 42%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: 34, bottom: 30, pointerEvents: "none" }}>
            <div style={{ color: "#38bdf8", fontWeight: 900, fontSize: 12, letterSpacing: 2 }}>SERIALEO ORIGINAL</div>
            <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.05, marginTop: 8, maxWidth: 460 }}>{series.find((s) => s.id === heroId)?.title}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", marginTop: 16 }}>
          <label className="proMuted">Stânga-Dreapta <input type="range" min="0" max="100" step="1" value={heroPos.x} onChange={(e) => setHeroPos((p) => ({ ...p, x: Number(e.target.value) }))} /></label>
          <label className="proMuted">Sus-Jos <input type="range" min="0" max="100" step="1" value={heroPos.y} onChange={(e) => setHeroPos((p) => ({ ...p, y: Number(e.target.value) }))} /></label>
          <label className="proMuted">Zoom <input type="range" min="1" max="1.8" step="0.01" value={heroPos.zoom} onChange={(e) => setHeroPos((p) => ({ ...p, zoom: Number(e.target.value) }))} /></label>
          <span className="proMuted">X {Math.round(heroPos.x)}% · Y {Math.round(heroPos.y)}% · Zoom {heroPos.zoom.toFixed(2)}</span>
          <button className="proBtnGray" onClick={() => setHeroPos({ x: 50, y: 12, zoom: 1 })}>Resetează</button>
          <button className="proBtnWhite" onClick={saveHero}>Salvează încadrarea</button>
        </div>
      </section>

      <section className="proSection">
        <h2>Abonamente</h2>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="proMuted">10 episoade · 19,99 lei</div></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="proMuted">30 episoade · 44,99 lei</div></div>
          <div className="v3Price"><div className="v3Big">👑 VIP lunar</div><div className="proMuted">Nelimitat · 39,99 lei/lună</div></div>
          <div className="v3Price"><div className="v3Big">👑 VIP anual</div><div className="proMuted">Nelimitat · 299,99 lei/an</div></div>
        </div>
        <p className="proMuted" style={{ marginTop: 14 }}>Plățile online se activează cu Stripe. Până atunci, oferi VIP și monede manual din CRM-ul de mai sus.</p>
      </section>
      <div style={{ height: 60 }} />
    </main>
  );
}
