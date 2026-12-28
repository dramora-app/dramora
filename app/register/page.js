"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [step, setStep] = useState("form");
  const [agree, setAgree] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) { setMsg("Eroare: " + error.message); return; }
    if (data.session) window.location.href = "/";
    else { setStep("code"); setMsg("Ți-am trimis un cod de verificare pe email, de la no-reply@serialeo.com."); }
  }

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: "signup" });
    setBusy(false);
    if (error) { setMsg("Cod greșit sau expirat. Verifică emailul și încearcă din nou."); return; }
    setMsg("Cont verificat! Ai primit 90 de monede cadou 🪙");
    setTimeout(() => { window.location.href = "/"; }, 1200);
  }

  return (
    <main className="pro" style={{ minHeight: "100svh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, position: "relative", overflow: "hidden" }}>
      <img src="/auth-bg.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", filter: "brightness(.95)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,14,20,.18), rgba(10,14,20,.55))" }} />
      <form onSubmit={step === "code" ? verify : submit} style={{ width: "100%", maxWidth: 400, position: "relative", background: "rgba(10,14,20,.86)", backdropFilter: "blur(14px)", border: "1px solid rgba(148,163,184,.25)", boxShadow: "0 30px 80px rgba(0,0,0,.6)", borderRadius: 16, padding: 34 }}>
        <Link href="/" className="proLogo" style={{ display: "flex", alignItems: "center", gap: 10 }}><img src="/logo.webp" alt="Serialeo" style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover" }} />SERIAL<span style={{ color: "#38bdf8" }}>EO</span></Link>
        <h1 style={{ fontSize: 30, fontWeight: 900, marginTop: 22 }}>Creează cont</h1>
        <p className="proMuted" style={{ margin: "8px 0 24px" }}>Primești 90 de monede gratis după verificarea contului cu codul primit pe email. 🪙</p>
        {step === "code" ? (
          <>
            <label className="proMuted">Cod de verificare (6 cifre)</label>
            <input inputMode="numeric" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456"
              style={{ width: "100%", background: "#0a0e14", border: "1px solid #38bdf8", color: "#38bdf8", borderRadius: 10, padding: "15px 14px", margin: "6px 0 22px", boxSizing: "border-box", fontSize: 24, fontWeight: 900, letterSpacing: 6, textAlign: "center" }} />
          </>
        ) : (
          <>
        <label className="proMuted">Email</label>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="numele@email.com"
          style={{ width: "100%", background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "13px 14px", margin: "6px 0 16px", boxSizing: "border-box" }} />
        <label className="proMuted">Parolă</label>
        <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="minim 6 caractere"
          style={{ width: "100%", background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "13px 14px", margin: "6px 0 18px", boxSizing: "border-box" }} />
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, color: "#cbd5e1", marginBottom: 20, cursor: "pointer", lineHeight: 1.5 }}>
          <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#38bdf8", flexShrink: 0 }} />
          <span>Sunt de acord cu <Link href="/termeni" target="_blank" style={{ color: "#38bdf8", fontWeight: 700 }}>Termenii și condițiile</Link>, <Link href="/confidentialitate" target="_blank" style={{ color: "#38bdf8", fontWeight: 700 }}>Politica de confidențialitate</Link> și <Link href="/rambursare" target="_blank" style={{ color: "#38bdf8", fontWeight: 700 }}>Politica de rambursare</Link>. Am cel puțin 16 ani.</span>
        </label>
          </>
        )}
        <button className="proBtnWhite" disabled={busy || (step !== "code" && !agree)} style={{ width: "100%", padding: 14, opacity: step !== "code" && !agree ? .55 : 1 }} data-x="1">
          {busy ? "Se procesează…" : step === "code" ? "Verifică codul" : "Creează cont gratis"}
        </button>
        {msg && <p style={{ marginTop: 14, color: msg.startsWith("Eroare") ? "#f87171" : "#4ade80", fontSize: 14 }}>{msg}</p>}
        <p className="proMuted" style={{ marginTop: 22, textAlign: "center" }}>
          Ai deja cont? <Link href="/login" style={{ color: "#38bdf8", fontWeight: 700 }}>Intră în cont</Link>
        </p>
      </form>
    </main>
  );
}
