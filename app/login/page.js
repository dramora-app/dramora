"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setMsg("Eroare: " + error.message);
    else window.location.href = "/";
  }

  return (
    <main className="pro" style={{ minHeight: "100svh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", overflow: "hidden" }}>
      <img src="/auth-bg.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", filter: "brightness(.95)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,14,20,.18), rgba(10,14,20,.55))" }} />
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 400, position: "relative", background: "rgba(10,14,20,.86)", backdropFilter: "blur(14px)", border: "1px solid rgba(148,163,184,.25)", boxShadow: "0 30px 80px rgba(0,0,0,.6)", borderRadius: 16, padding: 34 }}>
        <Link href="/" className="proLogo" style={{ display: "flex", alignItems: "center", gap: 10 }}><img src="/logo.webp" alt="Serialeo" style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover" }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></Link>
        <h1 style={{ fontSize: 30, fontWeight: 900, marginTop: 22 }}>Bine ai revenit</h1>
        <p className="proMuted" style={{ margin: "8px 0 24px" }}>Intră în cont și continuă drama.</p>
        <label className="proMuted">Email</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="numele@email.com"
          style={{ width: "100%", background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "13px 14px", margin: "6px 0 16px", boxSizing: "border-box" }} />
        <label className="proMuted">Parolă</label>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
          style={{ width: "100%", background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "13px 14px", margin: "6px 0 22px", boxSizing: "border-box" }} />
        <button className="proBtnWhite" disabled={busy} style={{ width: "100%", padding: 14 }}>
          {busy ? "Se conectează…" : "Intră în cont"}
        </button>
        {msg && <p style={{ marginTop: 14, color: "#f87171", fontSize: 14 }}>{msg}</p>}
        <p style={{ marginTop: 16, textAlign: "center" }}>
          <Link href="/forgot-password" style={{ color: "#38bdf8", fontWeight: 700, fontSize: 14 }}>Ai uitat parola?</Link>
        </p>
        <p className="proMuted" style={{ marginTop: 14, textAlign: "center" }}>
          Nu ai cont? <Link href="/register" style={{ color: "#38bdf8", fontWeight: 700 }}>Creează cont</Link>
        </p>
      </form>
    </main>
  );
}
