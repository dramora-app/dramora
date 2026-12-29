"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "../../lib/supabase";

const PACKS = {
  coins300: { title: "300 monede", sub: "10 episoade la alegere", price: "19,99 lei", amount: 1999, note: "Plată unică · monedele nu expiră", icon: "🪙" },
  coins900: { title: "900 monede", sub: "30 de episoade la alegere", price: "44,99 lei", amount: 4499, note: "Plată unică · cel mai avantajos", icon: "🪙", badge: "POPULAR" },
  vip: { title: "VIP nelimitat", sub: "Toate episoadele, fără limite", price: "39,99 lei/lună", amount: 3999, note: "Abonament lunar · anulezi oricând", icon: "👑" },
};

function CheckoutInner() {
  const params = useSearchParams();
  const [pack, setPack] = useState(params.get("pack") in PACKS ? params.get("pack") : "coins900");
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null));
  }, []);

  async function pay() {
    if (!user) { window.location.href = "/login"; return; }
    setBusy(true); setMsg("");
    const { data } = await supabase.auth.getSession();
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify({ pack, coupon: coupon.trim() || undefined }),
    });
    const j = await r.json().catch(() => ({}));
    if (j.url) window.location.href = j.url;
    else { setBusy(false); setMsg(j.error || "Eroare la plată. Încearcă din nou."); }
  }

  const p = PACKS[pack];
  return (
    <main className="pro" style={{ minHeight: "100svh", padding: "28px 20px 60px", position: "relative", overflow: "hidden" }}>
      <img src="/auth-bg.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(.8)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,14,20,.35), rgba(10,14,20,.92))" }} />
      <div style={{ position: "relative", maxWidth: 980, margin: "0 auto" }}>
        <Link href="/" className="proLogo" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <img src="/logo.webp" alt="Serialeo" style={{ width: 42, height: 42, borderRadius: 10, objectFit: "cover" }} />
          SERIAL<span style={{ color: "#38bdf8" }}>EO</span>
        </Link>
        <h1 style={{ fontSize: 38, fontWeight: 900, marginTop: 34 }}>Finalizează comanda</h1>
        <p className="proMuted" style={{ marginTop: 8 }}>Plată securizată cu cardul, prin Stripe. Monedele și VIP-ul se activează automat în contul tău.</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 22, marginTop: 30, alignItems: "start" }}>
          <section style={{ display: "grid", gap: 12 }}>
            {Object.entries(PACKS).map(([key, v]) => (
              <button key={key} onClick={() => setPack(key)} style={{
                textAlign: "left", cursor: "pointer", borderRadius: 16, padding: 20, color: "#fff",
                background: pack === key ? "rgba(14,165,233,.16)" : "rgba(10,14,20,.78)",
                border: pack === key ? "2px solid #38bdf8" : "1px solid rgba(148,163,184,.28)",
                backdropFilter: "blur(12px)",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 20 }}>{v.icon} {v.title}</strong>
                  {v.badge && <span style={{ background: "#38bdf8", color: "#04121f", fontWeight: 900, fontSize: 11, padding: "4px 8px", borderRadius: 999 }}>{v.badge}</span>}
                </div>
                <div className="proMuted" style={{ marginTop: 6 }}>{v.sub}</div>
                <div style={{ marginTop: 12, fontSize: 24, fontWeight: 900 }}>{v.price}</div>
                <div className="proMuted" style={{ marginTop: 4, fontSize: 13 }}>{v.note}</div>
              </button>
            ))}
          </section>

          <aside style={{ background: "rgba(10,14,20,.86)", backdropFilter: "blur(14px)", border: "1px solid rgba(148,163,184,.25)", borderRadius: 16, padding: 26, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
            <h2 style={{ fontSize: 22, fontWeight: 900 }}>Sumar</h2>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}><span>{p.title}</span><strong>{p.price}</strong></div>
            <div className="proMuted" style={{ marginTop: 6, fontSize: 13 }}>{p.note}</div>
            <hr style={{ borderColor: "rgba(148,163,184,.2)", margin: "18px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }}><span>Total</span><strong>{discount > 0 ? <><s style={{ color: "#64748b", marginRight: 8, fontSize: 15 }}>{p.price}</s><span style={{ color: "#4ade80" }}>{(Math.max(200, Math.round(p.amount * (100 - discount) / 100)) / 100).toFixed(2).replace(".", ",")} lei{pack === "vip" ? "/lună" : ""}</span></> : p.price}</strong></div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <input value={coupon} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setDiscount(0); }} placeholder="Cod de reducere" style={{ flex: 1, background: "#0a0e14", border: "1px solid #1e293b", color: "#fff", borderRadius: 10, padding: "12px 13px", textTransform: "uppercase" }} />
              <button className="proBtnGray" style={{ padding: "12px 16px", fontSize: 14 }} onClick={async () => {
                if (!coupon.trim()) return;
                const { data: c } = await supabase.from("coupons").select("*").eq("code", coupon.trim()).maybeSingle();
                if (!c || !c.active) { setDiscount(0); setMsg("Cod de reducere invalid."); return; }
                if (c.expires_at && new Date(c.expires_at) < new Date()) { setDiscount(0); setMsg("Codul a expirat."); return; }
                if (c.max_uses && c.used_count >= c.max_uses) { setDiscount(0); setMsg("Codul a fost folosit de prea multe ori."); return; }
                setDiscount(c.percent_off); setMsg(`Reducere ${c.percent_off}% aplicată.`);
              }}>Aplică</button>
            </div>
            {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, color: "#4ade80" }}><span>Reducere {discount}%</span><strong>−{((p.amount - Math.max(200, Math.round(p.amount * (100 - discount) / 100))) / 100).toFixed(2).replace(".", ",")} lei</strong></div>}
            <p className="proMuted" style={{ marginTop: 14, fontSize: 13 }}>
              {user ? `Cont: ${user.email}` : "Trebuie să fii logat ca să plătești."}
            </p>
            <button className="proBtnWhite" disabled={busy} onClick={pay} style={{ width: "100%", padding: 15, marginTop: 18, fontSize: 16 }}>
              {busy ? "Te redirecționăm la plată…" : user ? "Plătește securizat cu cardul" : "Intră în cont"}
            </button>
            {msg && <p style={{ marginTop: 14, color: "#f87171", fontSize: 14 }}>{msg}</p>}
            <p className="proMuted" style={{ marginTop: 16, fontSize: 12, lineHeight: 1.6 }}>
              🔒 Plata este procesată de Stripe. Serialeo nu îți vede și nu îți stochează datele cardului.
              După plată, monedele sau VIP-ul apar automat în cont. Prin plată accepți <Link href="/termeni" target="_blank" style={{ color: "#38bdf8" }}>Termenii</Link> și <Link href="/rambursare" target="_blank" style={{ color: "#38bdf8" }}>Politica de rambursare</Link> și ceri livrarea imediată a conținutului digital.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return <Suspense><CheckoutInner /></Suspense>;
}
