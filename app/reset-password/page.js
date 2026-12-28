"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
export default function ResetPage() {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setReady(!!data.session)); const { data: l } = supabase.auth.onAuthStateChange((e, s) => { if (s) setReady(true); }); return () => l.subscription.unsubscribe(); }, []);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMsg("Eroare: " + error.message);
    else { setMsg("Parola a fost schimbată! Te trimitem la login…"); setTimeout(() => { window.location.href = "/login"; }, 1500); }
  }
  return (
    <main className="pro" style={{ minHeight: "100svh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", overflow: "hidden" }}>
      <img src="/auth-bg.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,14,20,.18), rgba(10,14,20,.55))" }} />
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 400, position: "relative", background: "rgba(10,14,20,.86)", backdropFilter: "blur(14px)", border: "1px solid rgba(148,163,184,.25)", borderRadius: 16, padding: 34 }}>
        <Link href="/" className="proLogo" style={{ display: "flex", alignItems: "center", gap: 10 }}><img src="/logo.webp" alt="Serialeo" style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover" }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></Link>
        <h1 style={{ fontSize: 28, fontWeight: 900, marginTop: 22 }}>Parolă nouă</h1>
        <p className="proMuted" style={{ margin: "8px 0 24px" }}>{ready ? "Alege o parolă nouă pentru contul tău." : "Linkul de resetare nu e valid sau a expirat. Cere unul nou din pagina de login."}</p>
        <label className="proMuted">Parolă nouă (minim 6 caractere)</label>
        <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: "100%", background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "13px 14px", margin: "6px 0 22px", boxSizing: "border-box" }} />
        <button className="proBtnWhite" disabled={busy || !ready} style={{ width: "100%", padding: 14 }}>{busy ? "Se salvează…" : "Salvează parola nouă"}</button>
        {msg && <p style={{ marginTop: 14, color: "#7dd3fc", fontSize: 14 }}>{msg}</p>}
        <p className="proMuted" style={{ marginTop: 22, textAlign: "center" }}><Link href="/forgot-password" style={{ color: "#38bdf8", fontWeight: 700 }}>Cere link nou</Link></p>
      </form>
    </main>
  );
}
