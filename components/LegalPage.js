import Link from "next/link";

export default function LegalPage({ title, updated = "29 decembrie 2026", children }) {
  return (
    <main className="pro" style={{ minHeight: "100svh", background: "radial-gradient(900px 450px at 85% -10%, rgba(14,165,233,.16), transparent 60%), #0a0e14", color: "#fff" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 22px 70px" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 900, letterSpacing: 1, fontSize: 20 }}>
            <img src="/logo.webp" alt="Serialeo" style={{ width: 40, height: 40, borderRadius: 10, objectFit: "cover" }} />
            SERIAL<span style={{ color: "#38bdf8" }}>EO</span>
          </Link>
          <nav style={{ display: "flex", gap: 18, flexWrap: "wrap", marginLeft: "auto" }}>
            <Link href="/termeni">Termeni și condiții</Link>
            <Link href="/confidentialitate">Confidențialitate</Link>
            <Link href="/rambursare">Rambursare</Link>
          </nav>
        </header>
        <article style={{ marginTop: 38, background: "rgba(17,22,31,.94)", border: "1px solid #1e293b", borderRadius: 20, padding: "36px clamp(22px,5vw,48px)", boxShadow: "0 24px 70px rgba(0,0,0,.45)", lineHeight: 1.75 }}>
          <div style={{ color: "#38bdf8", fontWeight: 900, letterSpacing: 2, fontSize: 12 }}>SERIALEO.COM</div>
          <h1 style={{ fontSize: "clamp(30px,5vw,44px)", fontWeight: 900, lineHeight: 1.1, marginTop: 10 }}>{title}</h1>
          <p style={{ color: "#94a3b8", marginTop: 10 }}>Ultima actualizare: {updated}</p>
          <div className="legalBody">{children}</div>
        </article>
        <footer style={{ color: "#94a3b8", textAlign: "center", marginTop: 28, fontSize: 14 }}>
          © 2026 Serialeo · Contact: <a href="mailto:contact@serialeo.com" style={{ color: "#38bdf8" }}>contact@serialeo.com</a>
        </footer>
      </div>
      <style>{`.legalBody h2{font-size:21px;font-weight:900;margin:30px 0 8px}.legalBody p,.legalBody li{color:#cbd5e1}.legalBody ul{padding-left:22px}.legalBody a{color:#38bdf8}`}</style>
    </main>
  );
}
