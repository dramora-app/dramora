"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { series } from "../../lib/data";
import { getUser, signOut, loadRemote } from "../../lib/store";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    getUser().then(async (u) => {
      setUser(u);
      setChecked(true);
      if (u) setData(await loadRemote(u.id));
    });
  }, []);

  if (!checked) return <main className="pro" style={{ padding: 44 }}>Se încarcă…</main>;

  if (!user) {
    return (
      <main className="pro" style={{ padding: 44 }}>
        <Link href="/" className="proLogo">DRAMORA</Link>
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

  return (
    <main className="pro">
      <header className="proNav" style={{ position: "static" }}>
        <Link href="/" className="proLogo">DRAMORA</Link>
        <nav className="proLinks"><Link href="/">Acasă</Link><Link href="/search">Caută</Link><Link href="/notifications">Notificări</Link></nav>
      </header>
      <section className="proSection">
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <div className="proAvatar" style={{ width: 64, height: 64, fontSize: 26, borderRadius: 12 }}>{user.email[0].toUpperCase()}</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{user.email}</div>
            <div className="proMuted">{vipActive ? `👑 VIP până la ${new Date(data.vipUntil).toLocaleDateString("ro-RO")}` : "Cont gratuit"}</div>
          </div>
          <button className="proBtnGray" style={{ marginLeft: "auto" }} onClick={async () => { await signOut(); window.location.href = "/"; }}>Deconectează-te</button>
        </div>
        <div className="v3Pricing" style={{ maxWidth: "none", marginTop: 28 }}>
          <div className="v3Price"><div className="v3Big">🪙 {data?.coins ?? "–"}</div><div className="proMuted">Monedele mele</div></div>
          <div className="v3Price"><div className="v3Big">{data?.unlocked?.length ?? 0}</div><div className="proMuted">Episoade deblocate</div></div>
          <div className="v3Price"><div className="v3Big">{saved.length}</div><div className="proMuted">În Lista mea</div></div>
        </div>
      </section>
      <section className="proSection">
        <h2>Lista mea</h2>
        {saved.length === 0 ? <p className="proMuted">Încă nimic salvat. Apasă „Mai multe informații” pe o serie ca s-o adaugi.</p> : (
          <div className="proThumbRow">
            {saved.map((s) => (
              <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="proThumb">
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
