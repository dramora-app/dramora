"use client";
import Link from "next/link";
import { series } from "../../lib/data";

export default function NotificationsPage() {
  const items = [
    { icon: "🎬", title: "Episod nou", text: `„${series[0].title}” — episodul 1 e disponibil gratuit.`, when: "azi" },
    { icon: "🪙", title: "90 de monede gratis", text: "Conturile noi primesc 90 de monede după verificarea cu codul primit pe email.", when: "azi" },
    { icon: "🔥", title: "În curând", text: "„Miliardarul și menajera” și „Sora mea mi-a furat viața” ajung pe Serialeo.", when: "săptămâna asta" },
  ];
  return (
    <main className="pro">
      <header className="proNav" style={{ position: "static" }}>
        <Link href="/" className="proLogo">SERIALEO</Link>
        <nav className="proLinks"><Link href="/">Acasă</Link><Link href="/profile">Profil</Link></nav>
      </header>
      <section className="proSection">
        <h2 style={{ fontSize: 28 }}>Notificări</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 680 }}>
          {items.map((n, i) => (
            <div key={i} style={{ display: "flex", gap: 16, background: "#11161f", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 28 }}>{n.icon}</div>
              <div>
                <div style={{ fontWeight: 800 }}>{n.title} <span className="proMuted" style={{ fontWeight: 400 }}>· {n.when}</span></div>
                <div className="proMuted" style={{ marginTop: 4, lineHeight: 1.5 }}>{n.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
