"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { getUser, signIn, signOut, loadRemote } from "../../lib/store";


export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState(300);
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");

  async function refresh() {
    const [u, s] = await Promise.all([
      supabase.rpc("admin_list_users"),
      supabase.rpc("admin_stats"),
    ]);
    if (u.data) setUsers(u.data);
    if (s.data?.[0]) setStats(s.data[0]);
    if (u.error) setMsg("Eroare: " + u.error.message);
  }

  const [role, setRole] = useState(null);
  useEffect(() => {
    getUser().then(async (u) => {
      setUser(u);
      if (u) {
        const remote = await loadRemote(u.id);
        setRole(remote.role);
        if (remote.role === "admin") refresh();
      } else setRole("user");
    });
  }, []);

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
        <h1 style={{ fontSize: 34, fontWeight: 900 }}>Admin Dramora</h1>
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
        <div className="proLogo">DRAMORA <span style={{ color: "#38bdf8", fontSize: 14 }}>ADMIN</span></div>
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
